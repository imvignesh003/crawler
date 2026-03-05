import puppeteer from 'puppeteer';
import WebSocket from 'ws';
import config from '../../config.js';

class TraceWorker {
    constructor() {
        this.browserWSEndpoint = process.env.BROWSER_WS_ENDPOINT;
        this.targetId = process.env.TARGET_ID;
        this.scanId = process.env.SCAN_ID;
        this.wsUrl = process.env.WS_URL;

        this.browser = null;
        this.cdpSession = null;
        this.ws = null;
        this.traceEvents = [];
        this.isTracing = false;
        this.isCycling = false;
        this.monitorInterval = null;
    }

    async init() {
        try {
            this.browser = await puppeteer.connect({
                browserWSEndpoint: this.browserWSEndpoint
            });

            const targets = await this.browser.targets();
            const target = targets.find(t => t._targetId === this.targetId);

            if (!target) {
                throw new Error(`Target ${this.targetId} not found`);
            }

            this.cdpSession = await target.createCDPSession();

            this.cdpSession.on('Tracing.dataCollected', ({ value }) => {
                if (!Array.isArray(value) || value.length === 0) return;
                this.traceEvents.push(...value);
            });

            this.cdpSession.on('Tracing.tracingComplete', () => {
                this.isTracing = false;
            });

            await this.connectToHub();

            if (process.send) process.send({ type: 'ready' });

            process.on('message', async (msg) => {
                try {
                    switch (msg.type) {
                        case 'start':
                            await this.startTracing();
                            break;
                        case 'stop':
                            await this.stopTracing();
                            if (process.send) process.send({ type: 'tracing_stopped' });
                            break;
                        case 'cleanup':
                            await this.cleanup();
                            process.exit(0);
                            break;
                    }
                } catch (err) {
                    console.warn(`[WORKER][${this.scanId}] Message handler error: ${err.message}`);
                }
            });

            process.on('disconnect', async () => {
                await this.cleanup();
                process.exit(0);
            });

        } catch (err) {
            console.error(`[WORKER][${this.scanId}] Init failed:`, err);
            process.exit(1);
        }
    }

    async connectToHub() {
        return new Promise((resolve, reject) => {
            this.ws = new WebSocket(this.wsUrl);

            this.ws.on('open', () => {
                this.ws.send(JSON.stringify({
                    type: 'init',
                    scanId: this.scanId,
                    url: 'unknown',
                }));
                resolve();
            });

            this.ws.on('message', (data) => {
                try {
                    const msg = JSON.parse(data.toString());
                    if (msg.type === 'kill') {
                        if (process.send) process.send({ type: 'kill', reason: msg.reason });
                    } else if (msg.type === 'prediction') {
                        if (process.send) process.send({ type: 'prediction', probability: msg.probability });
                    }
                } catch (e) { }
            });

            this.ws.on('error', reject);
            setTimeout(() => reject(new Error('Hub connection timeout')), 5000);
        });
    }

    async safeStartTracing() {
        try {
            await this.cdpSession.send('Tracing.start', {
                traceConfig: {
                    recordMode: 'recordContinuously',
                    includedCategories: config.traceCategories,
                },
                transferMode: 'ReportEvents',
            });
            this.isTracing = true;
        } catch (err) {
            if (err.message.includes('already been started')) {
                this.isTracing = true;
                return;
            }
            throw err;
        }
    }

    async safeEndTracing() {
        try {
            await this.cdpSession.send('Tracing.end');
        } catch (err) {
            if (!err.message.includes('Tracing is not started')) {
                throw err;
            }
        }
    }

    async startTracing() {
        if (this.isTracing) return;
        await this.safeStartTracing();
        console.log(`[WORKER][${this.scanId}] Tracing started`);

        if (!this.monitorInterval) {
            this.monitorInterval = setInterval(async () => {
                if (this.isCycling) return;
                this.isCycling = true;

                try {
                    await this.safeEndTracing();

                    let attempts = 0;
                    while (this.isTracing && attempts < 20) {
                        await new Promise(r => setTimeout(r, 100));
                        attempts++;
                    }

                    await this.reportData();
                    if (this.monitorInterval) {
                        await this.safeStartTracing();
                    }
                } catch (err) {
                    console.warn(`[WORKER][${this.scanId}] Monitor cycle failed: ${err.message}`);
                } finally {
                    this.isCycling = false;
                }
            }, 5000);
        }
    }

    async reportData() {
        try {
            const runtimeEval = await this.cdpSession.send('Runtime.evaluate', {
                expression: `(function() {
                    if (typeof window.__getMalwareEvents !== 'function') return 'null';
                    var data = window.__getMalwareEvents();
                    return JSON.stringify(data);
                })()`,
                returnByValue: true
            }).catch(() => ({ result: { value: 'null' } }));

            let injected = null;
            try {
                if (runtimeEval.result?.value && runtimeEval.result.value !== 'null') {
                    injected = JSON.parse(runtimeEval.result.value);
                }
            } catch (e) { }

            const traces = [...this.traceEvents];
            this.traceEvents = [];

            if (this.ws?.readyState === WebSocket.OPEN) {
                this.ws.send(JSON.stringify({
                    type: 'data_chunk',
                    scanId: this.scanId,
                    traces,
                    injected
                }));
            }
        } catch (err) {
            console.warn(`[WORKER][${this.scanId}] Failed to report data: ${err.message}`);
        }
    }

    async stopTracing() {
        // Stop the monitor interval first
        if (this.monitorInterval) {
            clearInterval(this.monitorInterval);
            this.monitorInterval = null;
        }

        // Wait for any in-progress cycle to finish
        let waitAttempts = 0;
        while (this.isCycling && waitAttempts < 30) {
            await new Promise(r => setTimeout(r, 100));
            waitAttempts++;
        }

        // End tracing
        await this.safeEndTracing();

        // Wait for Tracing.tracingComplete to fire
        let attempts = 0;
        while (this.isTracing && attempts < 50) {
            await new Promise(r => setTimeout(r, 100));
            attempts++;
        }
        this.isTracing = false;

        // Final data flush — this is the data from the last tracing window
        await this.reportData();
    }

    async cleanup() {
        try { await this.stopTracing(); } catch (e) { }
        try { if (this.cdpSession) await this.cdpSession.detach(); } catch (e) { }
        try { if (this.browser) await this.browser.disconnect(); } catch (e) { }
        try { if (this.ws) this.ws.close(); } catch (e) { }
    }
}

const worker = new TraceWorker();
worker.init();
