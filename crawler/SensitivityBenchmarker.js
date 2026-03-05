import fs from 'fs';
import path from 'path';
import { generateSuite } from './SuiteGenerator.js';
import Crawler from './src/Crawler.js';
import TraceConsumer from './src/analyzer/TraceConsumer.js';
import config from './config.js';

const RESULTS_DIR = 'benchmark_results';
const MALICIOUS_COUNTS = [1, 2, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50];
const PATTERNS = ['uniform', 'burst'];

async function runBenchmark() {
    if (fs.existsSync(RESULTS_DIR)) {
        fs.readdirSync(RESULTS_DIR).forEach(f => fs.unlinkSync(path.join(RESULTS_DIR, f)));
    } else {
        fs.mkdirSync(RESULTS_DIR);
    }

    // Initial clean setup
    if (fs.existsSync('domain_data.json')) fs.unlinkSync('domain_data.json');

    const hub = new TraceConsumer();
    console.log('[BENCH] Starting Analyzer Hub...');
    await hub.start();

    const allData = [];

    for (const count of MALICIOUS_COUNTS) {
        for (const pattern of PATTERNS) {
            const suiteName = `suite_${count}_${pattern}`;
            const suiteDir = path.join(process.cwd(), suiteName);

            console.log(`\n[BENCH] Running: ${suiteName} (${count} malicious, ${pattern})`);

            // 1. Generate Suite
            generateSuite(suiteName, 50, 50 - count, pattern);

            // 2. Run Crawler
            const seedUrl = `http://localhost:8000/${suiteName}/page_0.html`;
            const crawler = new Crawler(seedUrl);
            const { results, domainAnalysis } = await crawler.run();

            // 3. Save Data
            const runData = {
                maliciousCount: count,
                pattern: pattern,
                domainAnalysis: domainAnalysis,
                timestamp: new Date().toISOString()
            };

            allData.push(runData);
            fs.writeFileSync(path.join(RESULTS_DIR, `${suiteName}.json`), JSON.stringify(runData, null, 2));

            // Clean up suite dir
            // fs.rmSync(suiteDir, { recursive: true, force: true });
        }
    }

    fs.writeFileSync('benchmark_final_data.json', JSON.stringify(allData, null, 2));
    console.log(`\n[BENCH] Benchmark complete. Data saved to benchmark_final_data.json`);

    hub.stop();
    process.exit(0);
}

runBenchmark().catch(err => {
    console.error('[BENCH] Fatal error:', err);
    process.exit(1);
});
