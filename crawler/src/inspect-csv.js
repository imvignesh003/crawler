/**
 * inspect-csv.js
 *
 * Quick sanity check on your generated features.csv
 * Run:  node inspect-csv.js [path/to/features.csv]
 */

import { readFileSync } from 'fs';

const CSV_FILE = process.argv[2] || './training_data/features.csv';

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

// ─────────────────────────────────────────────────────────────────────────────
const raw = readFileSync(CSV_FILE, 'utf8').trim().split('\n');
const header = raw[0].split(',');
const rows = raw.slice(1).map(r => r.split(','));

const labelIdx = header.indexOf('label');
const sourceIdx = header.indexOf('source_file');
const winIdx = header.indexOf('window_index');

console.log(`\n${'═'.repeat(60)}`);
console.log(`  CSV: ${CSV_FILE}`);
console.log(`  Total rows  : ${rows.length}`);
console.log(`  Total cols  : ${header.length}`);
console.log(`  Feature cols: ${FEATURE_NAMES.length} (expected)`);
console.log(`${'═'.repeat(60)}\n`);

// ── label counts ─────────────────────────────────────────────────────────────
const byLabel = {};
for (const r of rows) {
    const l = r[labelIdx] ?? 'unknown';
    byLabel[l] = (byLabel[l] || 0) + 1;
}

console.log('Label distribution:');
for (const [l, n] of Object.entries(byLabel)) {
    const pct = ((n / rows.length) * 100).toFixed(1);
    const bar = '█'.repeat(Math.round(n / rows.length * 40));
    console.log(`  ${l.padEnd(12)} ${String(n).padStart(5)} rows  ${pct.padStart(5)}%  ${bar}`);
}

// ── windows per source ────────────────────────────────────────────────────────
console.log('\nWindows per site (should be ~12):');
const bySite = {};
for (const r of rows) {
    const site = r[sourceIdx] ?? 'unknown';
    bySite[site] = (bySite[site] || 0) + 1;
}

const counts = Object.values(bySite);
const minW = Math.min(...counts);
const maxW = Math.max(...counts);
const avgW = (counts.reduce((a, b) => a + b, 0) / counts.length).toFixed(1);

console.log(`  Sites      : ${Object.keys(bySite).length}`);
console.log(`  Min windows: ${minW}`);
console.log(`  Max windows: ${maxW}`);
console.log(`  Avg windows: ${avgW}`);

// flag sites with fewer than expected windows
const LOW_THRESHOLD = 8;
const low = Object.entries(bySite).filter(([, n]) => n < LOW_THRESHOLD);
if (low.length > 0) {
    console.log(`\n  ⚠  Sites with < ${LOW_THRESHOLD} windows (check for nav errors):`);
    for (const [site, n] of low) {
        console.log(`     ${site}: ${n} windows`);
    }
}

// ── NaN / zero checks per feature ────────────────────────────────────────────
console.log('\nFeature quality (% rows where value > 0):');

for (const feat of FEATURE_NAMES) {
    const colIdx = header.indexOf(feat);
    if (colIdx === -1) {
        console.log(`  ${feat.padEnd(25)} ⚠  MISSING FROM CSV`);
        continue;
    }

    let nonZero = 0, nanCount = 0;
    for (const r of rows) {
        const v = Number(r[colIdx]);
        if (isNaN(v)) nanCount++;
        else if (v !== 0) nonZero++;
    }

    const nonZeroPct = ((nonZero / rows.length) * 100).toFixed(0);
    const flag = nonZero === 0 ? '  ← all zeros (check injection?)' :
        nanCount > 0 ? `  ← ${nanCount} NaN values` : '';

    console.log(`  ${feat.padEnd(25)} ${nonZeroPct.padStart(3)}% non-zero${flag}`);
}

// ── mean values by label for key features ────────────────────────────────────
const KEY_FEATURES = [
    'cpu_mean', 'eval_rate', 'exfiltration_pattern',
    'canvas_fp_rate', 'storage_read_rate', 'network_post_rate',
    'script_eval_rate', 'compile_rate'
];

console.log('\nMean feature values by label (key features):');
console.log(`${'Feature'.padEnd(25)} ${'benign'.padStart(10)} ${'malicious'.padStart(10)}`);
console.log('─'.repeat(50));

for (const feat of KEY_FEATURES) {
    const colIdx = header.indexOf(feat);
    if (colIdx === -1) continue;

    const byL = { benign: [], malicious: [] };
    for (const r of rows) {
        const l = r[labelIdx];
        const v = Number(r[colIdx]);
        if (!isNaN(v) && byL[l]) byL[l].push(v);
    }

    const mean = arr => arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(4) : 'n/a';

    console.log(
        `  ${feat.padEnd(23)} ${mean(byL.benign).padStart(10)} ${mean(byL.malicious).padStart(10)}`
    );
}

console.log(`\n${'═'.repeat(60)}`);
console.log(`  Ready for training: ${rows.length >= 100 ? '✓ YES' : `⚠  only ${rows.length} rows — collect more data`}`);
console.log(`${'═'.repeat(60)}\n`);