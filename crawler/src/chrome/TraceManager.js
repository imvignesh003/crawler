import { fork } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import config from '../../config.js';
import { MALWARE_MONITOR_INJECTION } from '../injection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default class TraceManager {
    constructor(page, scanId, hubPort = config.websocket.port) {
        this.page = page;
        this.scanId = scanId;
        this.hubPort = hubPort;
        this.worker = null;
        this.isReady = false;
        this.killCallback = null;
        this.predictionCallback = null;
    }

    async init() {
        await this.page.evaluateOnNewDocument(MALWARE_MONITOR_INJECTION);
        console.log(`[TRACE][${this.scanId}] Malware monitor injected`);

        const browserWSEndpoint = this.page.browser().wsEndpoint();
        const targetId = this.page.target()._targetId;
        const wsUrl = `ws://${config.websocket.host}:${this.hubPort}`;

        return new Promise((resolve, reject) => {
            this.worker = fork(path.join(__dirname, 'TraceWorker.js'), [], {
                env: {
                    ...process.env,
                    BROWSER_WS_ENDPOINT: browserWSEndpoint,
                    TARGET_ID: targetId,
                    SCAN_ID: this.scanId,
                    WS_URL: wsUrl
                }
            });

            this.worker.on('message', (msg) => {
                if (msg.type === 'ready') {
                    this.isReady = true;
                    resolve();
                } else if (msg.type === 'kill' && this.killCallback) {
                    this.killCallback(msg.reason);
                } else if (msg.type === 'prediction' && this.predictionCallback) {
                    this.predictionCallback(msg.probability);
                }
            });

            this.worker.on('error', reject);
            this.worker.on('exit', (code) => {
                if (code !== 0 && !this.isReady) {
                    reject(new Error(`TraceWorker exited with code ${code}`));
                }
            });

            setTimeout(() => {
                if (!this.isReady) {
                    reject(new Error('TraceWorker initialization timeout'));
                }
            }, 10000);
        });
    }

    async startTracing() {
        if (!this.isReady) throw new Error('TraceManager not ready');
        this.worker.send({ type: 'start' });
    }

    async stopTracing() {
        if (!this.worker || !this.worker.connected) return;

        // Wait for child to confirm tracing fully stopped + final data flushed
        await new Promise((resolve) => {
            const onMessage = (msg) => {
                if (msg.type === 'tracing_stopped') {
                    this.worker.removeListener('message', onMessage);
                    resolve();
                }
            };
            this.worker.on('message', onMessage);
            this.worker.send({ type: 'stop' });

            // Safety timeout
            setTimeout(() => {
                this.worker.removeListener('message', onMessage);
                resolve();
            }, 15000);
        });
    }

    onKillSignal(cb) {
        this.killCallback = cb;
    }

    onPrediction(cb) {
        this.predictionCallback = cb;
    }

    async cleanup() {
        if (this.worker && this.worker.connected) {
            return new Promise((resolve) => {
                this.worker.send({ type: 'cleanup' });
                const timeout = setTimeout(() => {
                    try { this.worker.kill('SIGKILL'); } catch (e) { }
                    resolve();
                }, 3000);
                this.worker.on('exit', () => {
                    clearTimeout(timeout);
                    resolve();
                });
            });
        }
    }
}
