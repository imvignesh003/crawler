import Crawler from './src/Crawler.js';
import config from './config.js';
import fs from 'fs';
import path from 'path';

const MALICIOUS_SUITES = [
    'suite_50_back-loaded',
    'suite_50_burst',
    'suite_50_front-loaded',
    'suite_50_middle-loaded',
    'suite_50_periodic',
    'suite_50_uniform'
];

const RESULTS_DIR = './bayesian_results';

async function runMaliciousBench() {
    console.log('🚀 Starting Malicious Suite Benchmark (Density 50)');

    if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR);

    // Clear previous results
    const oldFiles = fs.readdirSync(RESULTS_DIR);
    for (const file of oldFiles) fs.unlinkSync(path.join(RESULTS_DIR, file));

    // Clear domain tracking data
    if (fs.existsSync('./domain_data.json')) fs.unlinkSync('./domain_data.json');

    // Force monitoring duration to 10s (though config should have it)
    config.monitoringDuration = 10000;
    config.crawler.maxPages = 50;

    let completed = 0;

    for (const suiteName of MALICIOUS_SUITES) {
        completed++;
        console.log(`\\n[${completed}/${MALICIOUS_SUITES.length}] Benchmarking: ${suiteName} (100% malicious)`);

        try {
            const seedUrl = `http://localhost:8000/${suiteName}/page_0.html`;
            const crawler = new Crawler(seedUrl);
            const startTime = Date.now();
            const result = await crawler.run();
            const duration = Date.now() - startTime;

            // Extract density and pattern from suiteName (suite_50_pattern)
            const parts = suiteName.split('_');
            const density = parseInt(parts[1]);
            const pattern = parts[2];

            const report = {
                density,
                pattern,
                duration,
                domainAnalysis: result.domainAnalysis,
                timestamp: new Date().toISOString()
            };

            fs.writeFileSync(
                path.join(RESULTS_DIR, `${suiteName}.json`),
                JSON.stringify(report, null, 2)
            );

            console.log(`[BENCH] Completed ${suiteName} in ${(duration / 1000).toFixed(1)}s`);
            console.log(`[BAYES] Final Prob: ${(result.domainAnalysis.bayesian.probability * 100).toFixed(2)}%`);
        } catch (err) {
            console.error(`[ERROR] Failed benchmark for ${suiteName}:`, err.message);
        }
    }

    console.log('\\n✅ Malicious Suite Benchmark Complete.');
}

runMaliciousBench().catch(console.error);
