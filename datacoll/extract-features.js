import fs from 'fs';
import path from 'path';
import { createWriteStream } from 'fs';

class FeatureExtractor {
    constructor() {
        this.featureNames = [
            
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
    }

    
    extractFromTraces(events, windowDurationMs = 5000) {
        if (!events || events.length < 50) {
            return [];
        }

        
        events.sort((a, b) => (a.ts || 0) - (b.ts || 0));

        const startTs = events[0].ts || 0;
        const endTs = events[events.length - 1].ts || 0;
        const totalDuration = (endTs - startTs) / 1000;

        if (totalDuration < windowDurationMs) {
            
            const features = this._extractWindow(events);
            return features ? [features] : [];
        }

        
        const numWindows = Math.floor(totalDuration / windowDurationMs);
        const windows = [];

        for (let i = 0; i < numWindows; i++) {
            const windowStart = startTs + (i * windowDurationMs * 1000);
            const windowEnd = windowStart + (windowDurationMs * 1000);

            const windowEvents = events.filter(e => {
                const ts = e.ts || 0;
                return ts >= windowStart && ts < windowEnd;
            });

            if (windowEvents.length >= 50) {
                const features = this._extractWindow(windowEvents);
                if (features) {
                    windows.push(features);
                }
            }
        }

        return windows;
    }

    _extractWindow(events) {
        const startTs = events[0].ts || 0;
        const endTs = events[events.length - 1].ts || 0;
        const durationMs = (endTs - startTs) / 1000;
        const durationSec = Math.max(durationMs / 1000, 0.001);

        const features = {};

        
        const taskDurations = [];
        const cpuBySecond = {};

        for (const e of events) {
            const name = e.name || '';
            const dur = (e.dur || 0) / 1000;
            const ts = e.ts || 0;

            if (name === 'RunTask' || name === 'ThreadControllerImpl::RunTask') {
                taskDurations.push(dur);

                const second = Math.floor((ts - startTs) / 1000000);
                cpuBySecond[second] = (cpuBySecond[second] || 0) + dur;
            }
        }

        if (Object.keys(cpuBySecond).length > 0) {
            const cpuValues = Object.values(cpuBySecond);
            features.cpu_mean = this._mean(cpuValues);
            features.cpu_std = this._std(cpuValues);
            features.cpu_max = Math.max(...cpuValues);

            
            features.cpu_cv = features.cpu_std / Math.max(features.cpu_mean, 0.001);
        } else {
            features.cpu_mean = 0;
            features.cpu_std = 0;
            features.cpu_max = 0;
            features.cpu_cv = 0;
        }

        
        if (taskDurations.length > 0) {
            features.task_count = taskDurations.length;
            features.task_p50 = this._percentile(taskDurations, 50);
            features.task_p90 = this._percentile(taskDurations, 90);
            features.task_p99 = this._percentile(taskDurations, 99);
            features.long_task_count = taskDurations.filter(d => d > 50).length;
            features.long_task_pct = features.long_task_count / taskDurations.length;
        } else {
            features.task_count = 0;
            features.task_p50 = 0;
            features.task_p90 = 0;
            features.task_p99 = 0;
            features.long_task_count = 0;
            features.long_task_pct = 0;
        }

        
        const frameCount = events.filter(e => e.name === 'Frame').length;
        const paintCount = events.filter(e =>
            e.name === 'Paint' || e.name === 'CompositeLayers'
        ).length;
        const layoutCount = events.filter(e =>
            e.name === 'Layout' || e.name === 'UpdateLayoutTree'
        ).length;

        features.frame_rate = frameCount / durationSec;
        features.paint_rate = paintCount / durationSec;
        features.layout_rate = layoutCount / durationSec;

        
        const scriptEvalCount = events.filter(e =>
            e.name === 'EvaluateScript' || e.name === 'v8.evaluateModule'
        ).length;
        const compileCount = events.filter(e =>
            (e.name || '').toLowerCase().includes('compile')
        ).length;

        features.script_eval_rate = scriptEvalCount / durationSec;
        features.compile_rate = compileCount / durationSec;

        
        const gcEvents = events.filter(e => (e.name || '').includes('GC'));
        const gcDurations = gcEvents.map(e => (e.dur || 0) / 1000);

        if (gcDurations.length > 0) {
            features.gc_count = gcDurations.length;
            features.gc_mean_dur = this._mean(gcDurations);
            features.gc_total = gcDurations.reduce((a, b) => a + b, 0);
        } else {
            features.gc_count = 0;
            features.gc_mean_dur = 0;
            features.gc_total = 0;
        }

        
        const networkEvents = events.filter(e => {
            const cat = e.cat || '';
            return cat.includes('netlog') || cat.includes('network');
        });
        features.network_rate = networkEvents.length / durationSec;

        
        features.cpu_render_ratio = features.cpu_mean / Math.max(features.frame_rate, 0.1);

        return features;
    }


    extractFromInjected(injectedData) {
        if (!injectedData || !injectedData.events) {
            return this._emptyInjectedFeatures();
        }

        const events = injectedData.events;
        const durationSec = (injectedData.duration || 5000) / 1000;

        const features = {};

        
        const storageReads = events.filter(e =>
            ['ls_get', 'ss_get', 'cookie_get'].includes(e.a)
        );
        const storageWrites = events.filter(e =>
            ['ls_set', 'cookie_set'].includes(e.a)
        );

        features.storage_read_rate = storageReads.length / durationSec;
        features.storage_write_rate = storageWrites.length / durationSec;

        
        const networkEvents = events.filter(e => e.c === 'network');
        const postRequests = networkEvents.filter(e => e.d?.m === 'POST');
        const beaconEvents = events.filter(e => e.a === 'beacon');

        features.network_post_rate = postRequests.length / durationSec;
        features.beacon_rate = beaconEvents.length / durationSec;

        
        let exfiltrationCount = 0;
        for (const sr of storageReads) {
            const srTime = sr.t || 0;
            const hasNetwork = networkEvents.some(ne => {
                const neTime = ne.t || 0;
                return neTime > srTime && neTime - srTime < 1000;
            });
            if (hasNetwork) exfiltrationCount++;
        }
        features.exfiltration_pattern = exfiltrationCount / Math.max(storageReads.length, 1);

        
        features.download_count = events.filter(e => e.c === 'download').length;
        features.popup_count = events.filter(e => e.c === 'popup').length;

        
        features.iframe_rate = events.filter(e => e.c === 'iframe').length / durationSec;

        
        features.sensitive_input_rate = events.filter(e =>
            e.a === 'sensitive_input'
        ).length / durationSec;
        features.keylog_pattern = events.filter(e => e.a === 'rapid_monitor').length;

        
        const canvasOps = events.filter(e =>
            e.c === 'fingerprint' && (e.a || '').includes('canvas')
        );
        const webglOps = events.filter(e =>
            e.c === 'fingerprint' && (e.a || '').includes('webgl')
        );
        const audioOps = events.filter(e =>
            e.c === 'fingerprint' && (e.a || '').includes('audio')
        );

        features.canvas_fp_rate = canvasOps.length / durationSec;
        features.webgl_fp_rate = webglOps.length / durationSec;
        features.audio_fp_rate = audioOps.length / durationSec;

        
        features.eval_rate = events.filter(e => e.a === 'eval').length / durationSec;

        
        features.worker_count = events.filter(e => e.a === 'worker_create').length;
        features.wasm_count = events.filter(e => (e.a || '').includes('wasm')).length;


        features.redirect_count = events.filter(e => e.c === 'navigation').length;

        return features;
    }

    _emptyInjectedFeatures() {
        return {
            storage_read_rate: 0, storage_write_rate: 0,
            network_post_rate: 0, beacon_rate: 0,
            exfiltration_pattern: 0, download_count: 0,
            popup_count: 0, iframe_rate: 0,
            sensitive_input_rate: 0, keylog_pattern: 0,
            canvas_fp_rate: 0, webgl_fp_rate: 0, audio_fp_rate: 0,
            eval_rate: 0, worker_count: 0, wasm_count: 0,
            redirect_count: 0
        };
    }

    combineFeatures(traceFeatures, injectedFeatures) {
        return { ...traceFeatures, ...injectedFeatures };
    }


    toArray(features) {
        return this.featureNames.map(name => features[name] || 0);
    }

 

    _mean(arr) {
        if (arr.length === 0) return 0;
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    _std(arr) {
        if (arr.length === 0) return 0;
        const mean = this._mean(arr);
        const variance = arr.reduce((sum, x) => sum + Math.pow(x - mean, 2), 0) / arr.length;
        return Math.sqrt(variance);
    }

    _percentile(arr, p) {
        if (arr.length === 0) return 0;
        const sorted = [...arr].sort((a, b) => a - b);
        const index = (p / 100) * (sorted.length - 1);
        const lower = Math.floor(index);
        const upper = Math.ceil(index);
        const weight = index - lower;
        return sorted[lower] * (1 - weight) + sorted[upper] * weight;
    }
}

async function processTrainingData() {

    const extractor = new FeatureExtractor();
    const trainingDir = './training_data';

    const benignFiles = fs.readdirSync(path.join(trainingDir, 'benign'))
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(trainingDir, 'benign', f));

    const maliciousFiles = fs.readdirSync(path.join(trainingDir, 'malicious'))
        .filter(f => f.endsWith('.json'))
        .map(f => path.join(trainingDir, 'malicious', f));

    console.log(`📂 Found ${benignFiles.length} benign files`);
    console.log(`📂 Found ${maliciousFiles.length} malicious files\n`);

    if (benignFiles.length < 10 || maliciousFiles.length < 5) {
        console.log('WARNING: Insufficient training data!');
        console.log('   Recommended: 30+ benign, 25+ malicious\n');
    }

    const outputDir = './features_output';
    fs.mkdirSync(outputDir, { recursive: true });

    const csvPath = path.join(outputDir, 'features.csv');
    const csvStream = createWriteStream(csvPath);

    const header = [...extractor.featureNames, 'label', 'source_file'].join(',');
    csvStream.write(header + '\n');

    let totalWindows = 0;
    let benignWindows = 0;
    let maliciousWindows = 0;

    console.log('Processing benign files...');
    for (const filepath of benignFiles) {
        process.stdout.write(`   ${path.basename(filepath)}... `);

        try {
            const data = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
            const traces = data.traces || [];
            const injected = data.injected || {};

            const traceWindows = extractor.extractFromTraces(traces);
            const injectedFeatures = extractor.extractFromInjected(injected);

            for (const traceFeatures of traceWindows) {
                const combined = extractor.combineFeatures(traceFeatures, injectedFeatures);
                const featureArray = extractor.toArray(combined);


                const row = [...featureArray, 0, path.basename(filepath)].join(',');
                csvStream.write(row + '\n');

                benignWindows++;
                totalWindows++;
            }

            console.log(`${traceWindows.length} windows`);

        } catch (error) {
            console.log(`Error: ${error.message}`);
        }
    }

    console.log('\nProcessing malicious files...');
    for (const filepath of maliciousFiles) {
        process.stdout.write(`   ${path.basename(filepath)}... `);

        try {
            const data = JSON.parse(fs.readFileSync(filepath, 'utf-8'));
            const traces = data.traces || [];
            const injected = data.injected || {};

            const traceWindows = extractor.extractFromTraces(traces);
            const injectedFeatures = extractor.extractFromInjected(injected);

            for (const traceFeatures of traceWindows) {
                const combined = extractor.combineFeatures(traceFeatures, injectedFeatures);
                const featureArray = extractor.toArray(combined);

                const row = [...featureArray, 1, path.basename(filepath)].join(',');
                csvStream.write(row + '\n');

                maliciousWindows++;
                totalWindows++;
            }

            console.log(`${traceWindows.length} windows`);

        } catch (error) {
            console.log(`Error: ${error.message}`);
        }
    }

    csvStream.end();

    console.log('\n' + '═'.repeat(60));
    console.log('EXTRACTION COMPLETE\n');
    console.log(`Statistics:`);
    console.log(`   Total windows:     ${totalWindows}`);
    console.log(`   Benign windows:    ${benignWindows} (${(benignWindows / totalWindows * 100).toFixed(1)}%)`);
    console.log(`   Malicious windows: ${maliciousWindows} (${(maliciousWindows / totalWindows * 100).toFixed(1)}%)`);
    console.log(`   Features per row:  ${extractor.featureNames.length}`);

    const stats = fs.statSync(csvPath);
    const fileSizeMB = (stats.size / 1024 / 1024).toFixed(2);

    console.log(`\nOutput:`);
    console.log(`   File: ${csvPath}`);
    console.log(`   Size: ${fileSizeMB} MB`);
    console.log(`   Rows: ${totalWindows + 1} (including header)`);

    console.log(`\nNext steps:`);
    console.log(`   1. Upload ${csvPath} to Google Colab`);
    console.log(`   2. Run simplified training script (no feature extraction needed)`);
    console.log(`   3. Download trained model\n`);

    const metadataPath = path.join(outputDir, 'feature_metadata.json');
    fs.writeFileSync(metadataPath, JSON.stringify({
        feature_names: extractor.featureNames,
        total_features: extractor.featureNames.length,
        benign_count: benignWindows,
        malicious_count: maliciousWindows,
        total_count: totalWindows,
        created_at: new Date().toISOString()
    }, null, 2));

    console.log(`Metadata saved to ${metadataPath}\n`);
}

processTrainingData().catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});