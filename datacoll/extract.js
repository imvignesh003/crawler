
import fs from 'fs';
import path from 'path';
import { createWriteStream } from 'fs';
import { Worker } from 'worker_threads';
import { cpus } from 'os';
import { performance } from 'perf_hooks';

const NUM_WORKERS = Math.min(cpus().length, 8);
const CHUNK_SIZE = 10;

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

class WorkerPool {
    constructor(workerScript, poolSize) {
        this.workers = [];
        this.taskQueue = [];
        this.activeWorkers = 0;

        for (let i = 0; i < poolSize; i++) {
            const worker = new Worker(workerScript);
            this.workers.push({
                worker,
                busy: false
            });
        }
    }

    async executeTask(data) {
        return new Promise((resolve, reject) => {
            const task = { data, resolve, reject };

            const freeWorker = this.workers.find(w => !w.busy);

            if (freeWorker) {
                this._runTask(freeWorker, task);
            } else {
                this.taskQueue.push(task);
            }
        });
    }

    _runTask(workerObj, task) {
        workerObj.busy = true;
        this.activeWorkers++;

        const { worker } = workerObj;

        const onMessage = (result) => {
            cleanup();
            workerObj.busy = false;
            this.activeWorkers--;
            task.resolve(result);

            if (this.taskQueue.length > 0) {
                const nextTask = this.taskQueue.shift();
                this._runTask(workerObj, nextTask);
            }
        };

        const onError = (err) => {
            cleanup();
            workerObj.busy = false;
            this.activeWorkers--;
            task.reject(err);
        };

        const cleanup = () => {
            worker.off('message', onMessage);
            worker.off('error', onError);
        };

        worker.once('message', onMessage);
        worker.once('error', onError);
        worker.postMessage(task.data);
    }

    async terminate() {
        await Promise.all(this.workers.map(w => w.worker.terminate()));
    }
}

class UltraFastExtractor {
    constructor() {
        this.processed = 0;
        this.errors = 0;
        this.totalWindows = 0;
        this.benignWindows = 0;
        this.maliciousWindows = 0;
        this.totalFiles = 0;
        this.startTime = 0;
    }

    async processFiles(files, label, csvStream, workerPool) {
        const chunks = [];
        for (let i = 0; i < files.length; i += CHUNK_SIZE) {
            chunks.push(files.slice(i, i + CHUNK_SIZE));
        }

        console.log(`\nProcessing ${files.length} ${label} files in ${chunks.length} chunks...\n`);

        for (let chunkIdx = 0; chunkIdx < chunks.length; chunkIdx++) {
            const chunk = chunks[chunkIdx];
            const chunkStart = performance.now();

            const results = await Promise.all(
                chunk.map(filepath => this.processFile(filepath, label, csvStream, workerPool))
            );
            for (const result of results) {
                if (result.error) {
                    this.errors++;
                } else {
                    this.totalWindows += result.windows;
                    if (label === 'benign') {
                        this.benignWindows += result.windows;
                    } else {
                        this.maliciousWindows += result.windows;
                    }
                }
                this.processed++;
            }

            const chunkTime = ((performance.now() - chunkStart) / 1000).toFixed(2);
            const progress = ((chunkIdx + 1) / chunks.length * 100).toFixed(1);
            const elapsed = ((performance.now() - this.startTime) / 1000).toFixed(1);
            const rate = (this.processed / (elapsed || 1)).toFixed(1);

            console.log(`   Chunk ${chunkIdx + 1}/${chunks.length} (${progress}%) - ${chunk.length} files in ${chunkTime}s - ${rate} files/sec`);
        }

        console.log(`Completed ${label} files\n`);
    }

    async processFile(filepath, label, csvStream, workerPool) {
        const filename = path.basename(filepath);

        try {
            const fileContent = await fs.promises.readFile(filepath, 'utf-8');
            const data = JSON.parse(fileContent);
            const result = await workerPool.executeTask({
                traces: data.traces || [],
                injected: data.injected || {},
                label: label,
                filename: filename
            });

            if (!result.success) {
                return { windows: 0, error: result.error };
            }

            for (const row of result.rows) {
                const writeOk = csvStream.write(row + '\n');
                if (!writeOk) {
                    await new Promise(resolve => csvStream.once('drain', resolve));
                }
            }

            return { windows: result.windows, error: null };

        } catch (error) {
            return { windows: 0, error: error.message };
        }
    }
}

const WORKER_CODE = `
const { parentPort } = require('worker_threads');

const FEATURE_NAMES = ${JSON.stringify(FEATURE_NAMES)};

class FeatureExtractor {
    extractAllWindows(traces, injected, windowDurationMs = 5000) {
        if (!traces || traces.length < 50) return [];

        traces.sort((a, b) => (a.ts || 0) - (b.ts || 0));

        const startTs = traces[0].ts || 0;
        const endTs = traces[traces.length - 1].ts || 0;
        const totalDuration = (endTs - startTs) / 1000;

        const injectedFeatures = this.extractFromInjected(injected);

        if (totalDuration < windowDurationMs) {
            const traceFeats = this.extractWindow(traces);
            return traceFeats ? [{ ...traceFeats, ...injectedFeatures }] : [];
        }

        const numWindows = Math.floor(totalDuration / windowDurationMs);
        const windows = [];

        for (let i = 0; i < numWindows; i++) {
            const windowStart = startTs + (i * windowDurationMs * 1000);
            const windowEnd = windowStart + (windowDurationMs * 1000);

            const startIdx = this.binarySearch(traces, windowStart);
            const endIdx = this.binarySearch(traces, windowEnd);

            const windowEvents = traces.slice(startIdx, endIdx);

            if (windowEvents.length >= 50) {
                const traceFeats = this.extractWindow(windowEvents);
                if (traceFeats) {
                    windows.push({ ...traceFeats, ...injectedFeatures });
                }
            }
        }

        return windows;
    }

    binarySearch(events, targetTs) {
        let left = 0, right = events.length;
        while (left < right) {
            const mid = Math.floor((left + right) / 2);
            if ((events[mid].ts || 0) < targetTs) left = mid + 1;
            else right = mid;
        }
        return left;
    }

    extractWindow(events) {
        const startTs = events[0].ts || 0;
        const endTs = events[events.length - 1].ts || 0;
        const durationMs = (endTs - startTs) / 1000;
        const durationSec = Math.max(durationMs / 1000, 0.001);

        const features = {};
        const taskDurations = [];
        const cpuBySecond = new Map();

        let frameCount = 0, paintCount = 0, layoutCount = 0;
        let scriptEvalCount = 0, compileCount = 0;
        let gcCount = 0, gcTotalDur = 0, networkCount = 0;

        for (const e of events) {
            const name = e.name || '';
            const dur = (e.dur || 0) / 1000;
            const ts = e.ts || 0;

            if (name === 'RunTask' || name === 'ThreadControllerImpl::RunTask') {
                taskDurations.push(dur);
                const second = Math.floor((ts - startTs) / 1000000);
                cpuBySecond.set(second, (cpuBySecond.get(second) || 0) + dur);
            }
            else if (name === 'Frame') frameCount++;
            else if (name === 'Paint' || name === 'CompositeLayers') paintCount++;
            else if (name === 'Layout' || name === 'UpdateLayoutTree') layoutCount++;
            else if (name === 'EvaluateScript' || name === 'v8.evaluateModule') scriptEvalCount++;
            else if (name.toLowerCase().includes('compile')) compileCount++;
            else if (name.includes('GC')) { gcCount++; gcTotalDur += dur; }
            else if ((e.cat || '').includes('netlog') || (e.cat || '').includes('network')) networkCount++;
        }

        if (cpuBySecond.size > 0) {
            const cpuValues = Array.from(cpuBySecond.values());
            const cpuMean = cpuValues.reduce((a, b) => a + b, 0) / cpuValues.length;
            const cpuVariance = cpuValues.reduce((sum, x) => sum + (x - cpuMean) ** 2, 0) / cpuValues.length;
            const cpuStd = Math.sqrt(cpuVariance);
            features.cpu_mean = cpuMean;
            features.cpu_std = cpuStd;
            features.cpu_max = Math.max(...cpuValues);
            features.cpu_cv = cpuStd / Math.max(cpuMean, 0.001);
        } else {
            features.cpu_mean = features.cpu_std = features.cpu_max = features.cpu_cv = 0;
        }

        if (taskDurations.length > 0) {
            taskDurations.sort((a, b) => a - b);
            features.task_count = taskDurations.length;
            features.task_p50 = taskDurations[Math.floor(taskDurations.length * 0.5)];
            features.task_p90 = taskDurations[Math.floor(taskDurations.length * 0.9)];
            features.task_p99 = taskDurations[Math.floor(taskDurations.length * 0.99)];
            features.long_task_count = taskDurations.filter(d => d > 50).length;
            features.long_task_pct = features.long_task_count / taskDurations.length;
        } else {
            features.task_count = features.task_p50 = features.task_p90 = features.task_p99 = 0;
            features.long_task_count = features.long_task_pct = 0;
        }

        features.frame_rate = frameCount / durationSec;
        features.paint_rate = paintCount / durationSec;
        features.layout_rate = layoutCount / durationSec;
        features.script_eval_rate = scriptEvalCount / durationSec;
        features.compile_rate = compileCount / durationSec;
        features.gc_count = gcCount;
        features.gc_mean_dur = gcCount > 0 ? gcTotalDur / gcCount : 0;
        features.gc_total = gcTotalDur;
        features.network_rate = networkCount / durationSec;
        features.cpu_render_ratio = features.cpu_mean / Math.max(features.frame_rate, 0.1);

        return features;
    }

    extractFromInjected(injectedData) {
        if (!injectedData || !injectedData.events || injectedData.events.length === 0) {
            return {
                storage_read_rate: 0, storage_write_rate: 0, network_post_rate: 0, beacon_rate: 0,
                exfiltration_pattern: 0, download_count: 0, popup_count: 0, iframe_rate: 0,
                sensitive_input_rate: 0, keylog_pattern: 0, canvas_fp_rate: 0, webgl_fp_rate: 0,
                audio_fp_rate: 0, eval_rate: 0, worker_count: 0, wasm_count: 0, redirect_count: 0
            };
        }

        const events = injectedData.events;
        const durationSec = (injectedData.duration || 5000) / 1000;

        let storageReads = 0, storageWrites = 0, networkPosts = 0, beacons = 0;
        let downloads = 0, popups = 0, iframes = 0, sensitiveInputs = 0, keylogPatterns = 0;
        let canvasFp = 0, webglFp = 0, audioFp = 0, evals = 0, workers = 0, wasms = 0, redirects = 0;

        const networkEvents = [];
        const storageReadTimes = [];

        for (const e of events) {
            const c = e.c, a = e.a;
            if (a === 'ls_get' || a === 'ss_get' || a === 'cookie_get') {
                storageReads++; storageReadTimes.push(e.t || 0);
            } else if (a === 'ls_set' || a === 'cookie_set') storageWrites++;
            else if (c === 'network') {
                networkEvents.push(e.t || 0);
                if (e.d?.m === 'POST') networkPosts++;
            } else if (a === 'beacon') beacons++;
            else if (c === 'download') downloads++;
            else if (c === 'popup') popups++;
            else if (c === 'iframe') iframes++;
            else if (a === 'sensitive_input') sensitiveInputs++;
            else if (a === 'rapid_monitor') keylogPatterns++;
            else if (c === 'fingerprint') {
                if (a?.includes('canvas')) canvasFp++;
                else if (a?.includes('webgl')) webglFp++;
                else if (a?.includes('audio')) audioFp++;
            } else if (a === 'eval') evals++;
            else if (a === 'worker_create') workers++;
            else if (a?.includes('wasm')) wasms++;
            else if (c === 'navigation') redirects++;
        }

        let exfilCount = 0;
        for (const srTime of storageReadTimes) {
            if (networkEvents.some(neTime => neTime > srTime && neTime - srTime < 1000)) exfilCount++;
        }

        return {
            storage_read_rate: storageReads / durationSec,
            storage_write_rate: storageWrites / durationSec,
            network_post_rate: networkPosts / durationSec,
            beacon_rate: beacons / durationSec,
            exfiltration_pattern: storageReads > 0 ? exfilCount / storageReads : 0,
            download_count: downloads,
            popup_count: popups,
            iframe_rate: iframes / durationSec,
            sensitive_input_rate: sensitiveInputs / durationSec,
            keylog_pattern: keylogPatterns,
            canvas_fp_rate: canvasFp / durationSec,
            webgl_fp_rate: webglFp / durationSec,
            audio_fp_rate: audioFp / durationSec,
            eval_rate: evals / durationSec,
            worker_count: workers,
            wasm_count: wasms,
            redirect_count: redirects
        };
    }
}

parentPort.on('message', (data) => {
    try {
        const extractor = new FeatureExtractor();
        const windows = extractor.extractAllWindows(data.traces, data.injected);
        
        const rows = windows.map(features => {
            const featureArray = FEATURE_NAMES.map(name => features[name] || 0);
            const labelValue = data.label === 'benign' ? 0 : 1;
            return [...featureArray, labelValue, data.filename].join(',');
        });

        parentPort.postMessage({
            success: true,
            windows: windows.length,
            rows: rows
        });
    } catch (error) {
        parentPort.postMessage({
            success: false,
            error: error.message,
            windows: 0,
            rows: []
        });
    }
});
`;

async function main() {

    const trainingDir = './training_data';
    const outputDir = './features_output';
    console.log('Scanning for training data...');

    const benignFiles = fs.readdirSync(path.join(trainingDir, 'benign'))
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(trainingDir, 'benign', f));

    const maliciousFiles = fs.readdirSync(path.join(trainingDir, 'malicious'))
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(trainingDir, 'malicious', f));

    console.log(`   Found ${benignFiles.length} benign files`);
    console.log(`   Found ${maliciousFiles.length} malicious files`);
    console.log(`   Workers: ${NUM_WORKERS}`);
    console.log(`   Chunk size: ${CHUNK_SIZE} files\n`);

    if (benignFiles.length < 10 || maliciousFiles.length < 5) {
        console.log('WARNING: Insufficient training data!\n');
    }

    fs.mkdirSync(outputDir, { recursive: true });
    const workerScript = path.resolve(outputDir, 'worker.cjs');
    fs.writeFileSync(workerScript, WORKER_CODE);
    const workerPool = new WorkerPool(workerScript, NUM_WORKERS);
    const csvPath = path.join(outputDir, 'features.csv');
    const csvStream = createWriteStream(csvPath, { flags: 'w', highWaterMark: 1024 * 1024 });

    const header = [...FEATURE_NAMES, 'label', 'source_file'].join(',');
    csvStream.write(header + '\n');

    console.log(`Streaming to: ${csvPath}\n`);

    const extractor = new UltraFastExtractor();
    extractor.startTime = performance.now();
    extractor.totalFiles = benignFiles.length + maliciousFiles.length;

    await extractor.processFiles(benignFiles, 'benign', csvStream, workerPool);
    await extractor.processFiles(maliciousFiles, 'malicious', csvStream, workerPool);

    await workerPool.terminate();
    csvStream.end();
    await new Promise(resolve => csvStream.on('finish', resolve));

    const totalTime = ((performance.now() - extractor.startTime) / 1000).toFixed(2);

    console.log('EXTRACTION COMPLETE\n');
    console.log(`Performance:`);
    console.log(`   Total time:        ${totalTime}s`);
    console.log(`   Files/sec:         ${(extractor.processed / totalTime).toFixed(1)}`);
    console.log(`   Windows/sec:       ${(extractor.totalWindows / totalTime).toFixed(1)}\n`);

    console.log(`Results:`);
    console.log(`   Files processed:   ${extractor.processed}/${extractor.totalFiles}`);
    console.log(`   Errors:            ${extractor.errors}`);
    console.log(`   Total windows:     ${extractor.totalWindows}`);
    console.log(`   Benign:            ${extractor.benignWindows} (${(extractor.benignWindows / extractor.totalWindows * 100).toFixed(1)}%)`);
    console.log(`   Malicious:         ${extractor.maliciousWindows} (${(extractor.maliciousWindows / extractor.totalWindows * 100).toFixed(1)}%)`);

    const stats = fs.statSync(csvPath);
    const fileSizeMB = (stats.size / 1024 / 1024).toFixed(2);

    console.log(`\nOutput:`);
    console.log(`   File: ${csvPath}`);
    console.log(`   Size: ${fileSizeMB} MB`);
    console.log(`   Rows: ${extractor.totalWindows + 1}`);

    console.log(`\nNext: Upload to Colab and run train_from_csv.py\n`);

    fs.unlinkSync(workerScript);
}

main().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});