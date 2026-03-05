import { generateSuite } from './SuiteGenerator.js';
import Crawler from './src/Crawler.js';
import config from './config.js';
import fs from 'fs';
import path from 'path';

const CONFIGS = {
    densities: [1, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50],
    patterns: ['front-loaded', 'back-loaded', 'uniform', 'burst', 'middle-loaded', 'periodic']
};

const RESULTS_DIR = './bayesian_results';

async function runBenchmark() {
    console.log(`🚀 Starting Full Bayesian Benchmark (${CONFIGS.densities.length * CONFIGS.patterns.length} Scenarios)`);

    if (!fs.existsSync(RESULTS_DIR)) fs.mkdirSync(RESULTS_DIR);

    // Initial clean setup
    if (fs.existsSync('domain_data.json')) fs.unlinkSync('domain_data.json');

    // Force benchmark-specific config
    config.monitoringDuration = 10000;
    config.crawler.maxPages = 50;
    config.severity.killThreshold = 100.0; // Prevent early termination

    const totalScenarios = CONFIGS.densities.length * CONFIGS.patterns.length;
    let completed = 0;

    for (const density of CONFIGS.densities) {
        for (const pattern of CONFIGS.patterns) {
            completed++;
            const suiteName = `suite_${density}_${pattern}`;
            const suiteDir = `./${suiteName}`;

            // Check if already completed (simple resume)
            if (fs.existsSync(path.join(RESULTS_DIR, `${suiteName}.json`))) {
                console.log(`[BENCH] [${completed}/${totalScenarios}] Skipping ${suiteName} (Already Done)`);
                continue;
            }

            console.log(`\n[BENCH] [${completed}/${totalScenarios}] Starting: ${suiteName} (${density} malicious, ${pattern})`);

            // 1. Generate Suite
            generateSuite(suiteDir, 50, 50 - density, pattern);

            try {
                // 2. Run Crawler (Sequential)
                const seedUrl = `http://localhost:8000/${suiteName}/page_0.html`;
                const crawler = new Crawler(seedUrl);
                const startTime = Date.now();
                const result = await crawler.run();
                const duration = Date.now() - startTime;

                // 3. Save Result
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
                console.log(`[BAYES] Prob: ${(result.domainAnalysis.bayesian.probability * 100).toFixed(2)}% | Outliers: ${result.domainAnalysis.outliers.mad.length}`);
            } catch (err) {
                console.error(`[ERROR] Failed benchmark for ${suiteName}:`, err.message);
            } finally {
                // Keep suite dir for inspection if needed, or remove to save space
                // fs.rmSync(suiteDir, { recursive: true, force: true });
            }
        }
    }

    console.log('\n✅ Full Bayesian Benchmark Complete.');
    console.log(`Results saved to ${RESULTS_DIR}/`);
    process.exit(0);
}

runBenchmark().catch(console.error);
