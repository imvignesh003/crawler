import { MALWARE_MONITOR_INJECTION } from './injection.js';

export default class TraceManager {
    constructor(page, scanId) {
        this.page = page;
        this.scanId = scanId;
        this.cdpSession = null;

        this.traceEvents = [];
        this.injectedEvents = null;

        this.isTracing = false;
        this.shouldCycle = false;

        this.cycleIntervalMs = 5000;
    }

    async init() {
        await this.page.evaluateOnNewDocument(MALWARE_MONITOR_INJECTION);
        console.log(`[TRACE][${this.scanId}]  Malware monitor injected`);

        this.cdpSession = await this.page.createCDPSession();

        this.cdpSession.on('Tracing.dataCollected', (params) => {
            if (params?.value?.length) {
                this.traceEvents.push(...params.value);
                console.log(
                    `[TRACE][${this.scanId}] +${params.value.length} events (total: ${this.traceEvents.length})`
                );
            }
        });
    }

    async startTracing() {
        if (this.isTracing) return;

        await this._startOnce();

        this.isTracing = true;
        this.shouldCycle = true;

        console.log(`[TRACE][${this.scanId}]Tracing started (cyclic)`);

        // Fire and forget async loop
        this._cycleLoop().catch(err => {
            console.error(`[TRACE][${this.scanId}] Cycle loop crashed:`, err);
        });
    }

    async _startOnce() {
        await this.cdpSession.send('Tracing.start', {
            traceConfig: {
                recordMode: 'recordContinuously',
                includedCategories: [
                    'devtools.timeline',
                    'v8.execute',
                    'v8.compile',
                    'scheduler',
                    'toplevel',
                    'disabled-by-default-devtools.timeline',
                    'disabled-by-default-devtools.timeline.frame',
                    'disabled-by-default-v8.cpu_profiler',
                ]
            },
            transferMode: 'ReportEvents',
        });
    }

    async _stopOnce() {
        await this.cdpSession.send('Tracing.end');

        await new Promise(resolve => {
            this.cdpSession.once('Tracing.tracingComplete', resolve);
        });
    }

    async _cycleLoop() {
        while (this.shouldCycle) {
            await new Promise(r => setTimeout(r, this.cycleIntervalMs));

            if (!this.shouldCycle) break;

            try {
                await this._stopOnce();
                await this._startOnce();
            } catch (e) {
                console.warn(
                    `[TRACE][${this.scanId}]Trace cycle skipped:`,
                    e.message
                );
            }
        }
    }

    async stopTracing() {
        if (!this.isTracing) return;

        this.shouldCycle = false;

        try {
            await this._stopOnce();
        } catch (e) {
            console.warn(
                `[TRACE][${this.scanId}] Tracing stop warning:`,
                e.message
            );
        } finally {
            this.isTracing = false;
        }
    }

    async getInjectedEvents() {
        try {
            return await this.page.evaluate(() => {
                return typeof window.__getMalwareEvents === 'function'
                    ? window.__getMalwareEvents()
                    : null;
            });
        } catch (e) {
            console.error(
                `[TRACE][${this.scanId}] Failed to get injected events:`,
                e.message
            );
            return null;
        }
    }

    getTraceEvents() {
        return this.traceEvents;
    }

    async getData() {
        const injected = await this.getInjectedEvents();

        return {
            traces: this.traceEvents,
            injected,
            scanId: this.scanId
        };
    }

    async cleanup() {
        await this.stopTracing();
        if (this.cdpSession) {
            await this.cdpSession.detach();
        }
    }
}
