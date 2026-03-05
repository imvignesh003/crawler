import puppeteer from 'puppeteer';
import { WebSocketServer } from 'ws';
import WebSocket from 'ws';
import { fork } from 'child_process';
import { createWriteStream, existsSync, mkdirSync } from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';


import FeatureExtractor from './analyzer/FeatureExtractor.js';
import config from '/home/vignesh-inc5683/headless/maldet/config.js';
import { MALWARE_MONITOR_INJECTION } from './injection.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const OUTPUT_DIR = './training_data';
const CSV_FILE = path.join(OUTPUT_DIR, 'features1.csv');
const MONITOR_SECS = 60;
const CYCLE_MS = 5000;
const WS_PORT = 9225;


const FEATURE_NAMES = [
    'cpu_mean', 'cpu_std', 'cpu_max', 'cpu_cv',
    'task_count', 'task_p50', 'task_p90', 'task_p99',
    'long_task_count', 'long_task_pct',
    'frame_rate', 'paint_rate', 'layout_rate',
    'script_eval_rate', 'compile_rate',
    'gc_count', 'gc_mean_dur', 'gc_total',
    'network_rate', 'cpu_render_ratio',
    'storage_read_rate', 'storage_write_rate',
    'network_post_rate', 'beacon_rate',
    'exfiltration_pattern', 'download_count',
    'popup_count', 'iframe_rate',
    'sensitive_input_rate', 'keylog_pattern',
    'canvas_fp_rate', 'webgl_fp_rate', 'audio_fp_rate',
    'eval_rate', 'worker_count', 'wasm_count',
    'redirect_count'
];


function ensureCSV() {
    mkdirSync(OUTPUT_DIR, { recursive: true });

    if (!existsSync(CSV_FILE)) {

        const header = ['source_file', 'label', 'window_index', ...FEATURE_NAMES].join(',');
        const stream = createWriteStream(CSV_FILE, { flags: 'w' });
        stream.write(header + '\n');
        stream.end();
        console.log(`[CSV] Created ${CSV_FILE} with headers`);
    }
}

function appendRow(sourceFile, label, windowIndex, features) {
    const values = FEATURE_NAMES.map(name => {
        const v = features[name];
        return (v !== undefined && v !== null) ? Number(v) : 0;
    });

    const row = [sourceFile, label, windowIndex, ...values].join(',');

    const stream = createWriteStream(CSV_FILE, { flags: 'a' });
    stream.write(row + '\n');
    stream.end();
}

class CollectorHub {
    constructor(port, label, sourceFile, onComplete) {
        this.port = port;
        this.label = label;
        this.sourceFile = sourceFile;
        this.onComplete = onComplete;
        this.wss = null;
        this.extractor = new FeatureExtractor(CYCLE_MS);
        this.windowIndex = 0;
        this.rowsWritten = 0;
    }

    start() {
        return new Promise((resolve) => {
            this.wss = new WebSocketServer({ port: this.port });

            this.wss.on('connection', (ws) => {
                console.log(`[HUB] TraceWorker connected`);

                ws.on('message', (raw) => {
                    try {
                        const msg = JSON.parse(raw.toString());

                        // data_chunk is exactly what TraceWorker already sends
                        if (msg.type === 'data_chunk' || msg.type === 'init') {
                            if (msg.type === 'data_chunk') {
                                this.handleChunk(msg);
                            }
                        }
                    } catch (e) {
                        console.error('[HUB] Parse error:', e.message);
                    }
                });

                ws.on('close', () => {
                    console.log(`[HUB] TraceWorker disconnected — ${this.rowsWritten} rows written`);
                    this.onComplete(this.rowsWritten);
                });
            });

            this.wss.on('listening', () => {
                console.log(`[HUB] Listening on ws://localhost:${this.port}`);
                resolve();
            });
        });
    }

    handleChunk(msg) {
        const features = this.extractor.processBatch({
            traces: msg.traces || [],
            injected: msg.injected || null
        });

        if (features) {
            this.windowIndex++;
            appendRow(this.sourceFile, this.label, this.windowIndex, features);
            this.rowsWritten++;
            console.log(`[HUB] Window ${this.windowIndex} → row written`
                + ` (cpu_mean=${features.cpu_mean?.toFixed(2)}`
                + ` eval_rate=${features.eval_rate?.toFixed(4)})`);
        }
    }

    stop() {
        if (this.wss) this.wss.close();
    }
}

class CollectorTraceManager {
    constructor(page, scanId) {
        this.page = page;
        this.scanId = scanId;
        this.worker = null;
        this.isReady = false;
    }

    async init() {
        await this.page.evaluateOnNewDocument(MALWARE_MONITOR_INJECTION);
        console.log(`[TM] Malware monitor injected`);

        const browserWSEndpoint = this.page.browser().wsEndpoint();
        const targetId = this.page.target()._targetId;
        const wsUrl = `ws://localhost:${WS_PORT}`;

        return new Promise((resolve, reject) => {
            console.log(`[TM] Forking TraceWorker...`);

            this.worker = fork(
                path.join(__dirname, 'chrome/TraceWorker.js'),
                [],
                {
                    env: {
                        ...process.env,
                        BROWSER_WS_ENDPOINT: browserWSEndpoint,
                        TARGET_ID: targetId,
                        SCAN_ID: this.scanId,
                        WS_URL: wsUrl
                    }
                }
            );

            this.worker.on('message', (msg) => {
                if (msg.type === 'ready') {
                    this.isReady = true;
                    resolve();
                }
            });

            this.worker.on('error', reject);
            this.worker.on('exit', (code) => {
                if (code !== 0 && !this.isReady) {
                    reject(new Error(`TraceWorker exited with code ${code}`));
                }
            });

            setTimeout(() => {
                if (!this.isReady) reject(new Error('TraceWorker init timeout'));
            }, 10000);
        });
    }

    start() { this.worker.send({ type: 'start' }); }
    stop() { this.worker?.send({ type: 'stop' }); }

    async cleanup() {
        if (!this.worker) return;
        return new Promise((resolve) => {
            this.worker.send({ type: 'cleanup' });
            const t = setTimeout(() => { this.worker.kill('SIGKILL'); resolve(); }, 2000);
            this.worker.on('exit', () => { clearTimeout(t); resolve(); });
        });
    }
}

async function collectSite(url, label, siteId) {
    const sourceFile = `${label}-${siteId}`;

    console.log(`\n${'='.repeat(60)}`);
    console.log(`URL   : ${url}`);
    console.log(`Label : ${label}`);
    console.log(`ID    : ${siteId}`);
    console.log(`Rows  : up to ${MONITOR_SECS / (CYCLE_MS / 1000)} (one per ${CYCLE_MS / 1000}s window)`);
    console.log(`${'='.repeat(60)}\n`);

    ensureCSV();

    let resolveComplete;
    const completionPromise = new Promise(r => (resolveComplete = r));

    const hub = new CollectorHub(WS_PORT, label, sourceFile, (rows) => {
        resolveComplete(rows);
    });
    await hub.start();

    const browser = await puppeteer.launch({
        headless: config.browser.headless,
        args: config.browser.args
    });

    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    const scanId = sourceFile;

    const tm = new CollectorTraceManager(page, scanId);
    await tm.init();

    tm.start();

    console.log(`[COLLECTOR] Navigating to ${url}...`);
    try {
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: config.browser.timeout
        });
        console.log(`[COLLECTOR] Page loaded, monitoring ${MONITOR_SECS}s...`);
    } catch (err) {
        console.warn(`[COLLECTOR] Navigation warning: ${err.message}`);
    }

    for (let elapsed = 0; elapsed < MONITOR_SECS; elapsed += CYCLE_MS / 1000) {
        await new Promise(r => setTimeout(r, CYCLE_MS));
        console.log(`[COLLECTOR] ${elapsed + CYCLE_MS / 1000}s / ${MONITOR_SECS}s`);
    }

    console.log(`[COLLECTOR] Stopping tracing...`);
    tm.stop();

    await new Promise(r => setTimeout(r, 2000));

    await tm.cleanup();
    await browser.close();
    hub.stop();

    console.log(`\n[COLLECTOR] Done — check ${CSV_FILE}`);
}

const args = process.argv.slice(2);

if (args.length < 3) {
    console.log(`node collect-data.js <url> <label> <site_id>`);
    process.exit(1);
}

const [url, label, siteId] = args;

collectSite(url, label, siteId).catch(err => {
    console.error('[FATAL]', err);
    process.exit(1);
});