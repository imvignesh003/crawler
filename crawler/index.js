import Crawler from './src/Crawler.js';
import config from './config.js';

async function main() {
    const seedUrl = process.argv[2] || process.env.SEED_URL || 'https://www.wikipedia.org/';

    const crawler = new Crawler(seedUrl);

    // Handle cleanup
    process.on('SIGINT', async () => {
        console.log('\n[MAIN] Interrupted, cleaning up...');
        process.exit(0);
    });

    console.log('[MAIN] Starting Crawler...');
    const { results, domainAnalysis, bayesianSummary } = await crawler.run();

    console.log('\n[MAIN] Crawl completed.');
    console.log(`Total pages: ${results.length}`);
    console.log(`Malware detections: ${results.filter(r => r.killed).length}`);

    process.exit(0);
}

main().catch(err => {
    console.error('[MAIN] Fatal error:', err);
    process.exit(1);
});
