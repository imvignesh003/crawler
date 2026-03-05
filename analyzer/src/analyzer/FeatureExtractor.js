export default class FeatureExtractor {
    constructor(windowMs = 5000) {
        this.windowMs = windowMs;
        this.reset();
    }

    reset() {
        this.traceEvents = [];
        this.startTime = null;
    }

    processBatch(data) {
        const { traces, injected } = data;

        if (traces && traces.length > 0) {
            this.traceEvents.push(...traces);
            if (!this.startTime) {
                this.startTime = traces[0].ts;
            }
        }

        if (injected) {
            const features = this.extractCombined(this.traceEvents, injected);
            this.reset();
            return features;
        }

        return null;
    }

    extractCombined(traces, injectedData) {
        const traceFeatures = this.extractFromTraces(traces) || this.getEmptyTraceFeatures();
        const injectedFeatures = this.extractFromInjected(injectedData) || this.getEmptyInjectedFeatures();

        return {
            ...traceFeatures,
            ...injectedFeatures,
            timestamp: Date.now()
        };
    }

    extractFromTraces(events) {
        if (!events || events.length === 0) {
            console.log("No events");
            return null;
        }

        console.log("Events: ", events.length);

        events.sort((a, b) => (a.ts || 0) - (b.ts || 0));
        const startTs = events[0].ts || 0;
        const endTs = events[events.length - 1].ts || 0;
        const durationMs = (endTs - startTs) / 1000;
        const durationSec = Math.max(durationMs / 1000, 1);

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

        const features = {};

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

    getEmptyTraceFeatures() {
        return {
            cpu_mean: 0, cpu_std: 0, cpu_max: 0, cpu_cv: 0,
            task_count: 0, task_p50: 0, task_p90: 0, task_p99: 0,
            long_task_count: 0, long_task_pct: 0,
            frame_rate: 0, paint_rate: 0, layout_rate: 0,
            script_eval_rate: 0, compile_rate: 0,
            gc_count: 0, gc_mean_dur: 0, gc_total: 0,
            network_rate: 0, cpu_render_ratio: 0
        };
    }

    extractFromInjected(injectedData) {
        if (!injectedData || !injectedData.events) {
            console.log("No injected data");
            return this.getEmptyInjectedFeatures();
        }

        console.log("Injected data: ", injectedData.events.length);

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


        //TODO: To find an updated logic to find exfiltration pattern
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

    getEmptyInjectedFeatures() {
        return {
            storage_read_rate: 0, storage_write_rate: 0, network_post_rate: 0, beacon_rate: 0,
            exfiltration_pattern: 0, download_count: 0, popup_count: 0, iframe_rate: 0,
            sensitive_input_rate: 0, keylog_pattern: 0, canvas_fp_rate: 0, webgl_fp_rate: 0,
            audio_fp_rate: 0, eval_rate: 0, worker_count: 0, wasm_count: 0, redirect_count: 0
        };
    }

    static toFeatureArray(features) {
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
        return FEATURE_NAMES.map(name => {
            const val = features[name];
            return (val !== undefined && val !== null) ? Number(val) : 0;
        });
    }
}
