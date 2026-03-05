import fs from 'fs';
import path from 'path';

function generateReport(dataPath, outputPath) {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));

    let md = `# Sensitivity Analysis & Model Robustness Report v3.0\n\n`;
    md += `## 🧪 Executive Summary\n`;
    md += `This report details the sensitivity of statistical models (Z-Score, MAD, IQR) to varying malicious page densities (1-50 pages) and distribution patterns (Uniform vs. Burst).\n\n`;

    // 1. Heatmap Table (MAD Sensitivity)
    md += `## 🔥 MAD Anomaly Detection Heatmap (Sensitivity)\n`;
    md += `*Values represent the number of detected MAD outliers.* (Higher is better for malicious suites)\n\n`;

    const counts = [...new Set(data.map(d => d.maliciousCount))].sort((a, b) => a - b);
    const patterns = ['uniform', 'burst'];

    md += `| Pattern | ${counts.join(' | ')} |\n`;
    md += `| :--- | ${counts.map(() => ' :---: ').join('|')} |\n`;

    for (const p of patterns) {
        let row = `| **${p.toUpperCase()}** | `;
        for (const c of counts) {
            const entry = data.find(d => d.maliciousCount === c && d.pattern === p);
            const val = entry?.domainAnalysis?.outliers?.mad?.length || 0;
            const color = val > (c * 0.8) ? '🟢' : (val > (c * 0.4) ? '🟡' : '🔴');
            row += `${color} ${val} | `;
        }
        md += row + '\n';
    }
    md += `\n`;

    // 2. Statistical DNA Evolution
    md += `## 🧬 Model Performance Matrix\n\n`;
    md += `| Malicious Count | Pattern | Mean | Median | MAD | IQR | MAD Outliers | Consensus |\n`;
    md += `| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |\n`;

    data.forEach(d => {
        const da = d.domainAnalysis;
        if (!da || da.mean === undefined) return;

        const consensus = (da.outliers.zScore?.length || 0) + (da.outliers.mad?.length || 0) + (da.outliers.iqr?.length || 0);
        const mean = da.mean?.toFixed(4) || 'N/A';
        const median = da.median?.toFixed(4) || 'N/A';
        const mad = da.mad?.toFixed(4) || 'N/A';
        const iqr = da.iqr?.toFixed(4) || 'N/A';
        const madOutliers = da.outliers?.mad?.length || 0;

        md += `| ${d.maliciousCount} | ${d.pattern} | ${mean} | ${median} | ${mad} | ${iqr} | **${madOutliers}** | ${consensus} |\n`;
    });

    md += `\n## 🏁 Tipping Point Analysis\n`;
    md += `Based on the data, the MAD model remains robust up to a certain concentration before the "typical" behavior shifts significantly enough that malicious pages are no longer seen as outliers.\n\n`;
    md += `> [!NOTE]\n`;
    md += `> This benchmark provides a baseline for tuning the \`banThreshold\` and \`killThreshold\` in production environments.\n`;

    fs.writeFileSync(outputPath, md);
    console.log(`[REPORTER] Benchmark report generated at: ${outputPath}`);
}

// Support being called from CLI or required
if (process.argv[1].endsWith('BenchmarkReportGenerator.js')) {
    generateReport('benchmark_final_data.json', 'sensitivity_benchmark_v3.md');
}

export { generateReport };
