import puppeteer from 'puppeteer';
import TraceManager from './trace-manager.js';
import fs from 'fs';
import path from 'path';

const OUTPUT_DIR = './training_data';

async function collectSite(url, label, siteId) {
    console.log(`\n${'='.repeat(60)}`);
    console.log(`Collecting: ${url}`);
    console.log(`   Label: ${label}`);
    console.log(`   ID: ${siteId}`);
    console.log(`${'='.repeat(60)}\n`);

    const browser = await puppeteer.launch({
        headless: false,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
        ]
    });

    const page = await browser.newPage();
    const scanId = `${label}-${siteId}`;

    const traceManager = new TraceManager(page, scanId);
    await traceManager.init();

    await traceManager.startTracing();

    console.log(`🌐 Loading page...`);
    const startTime = Date.now();

    try {
        await page.goto(url, {
            waitUntil: 'networkidle2',
            timeout: 30000
        });

        console.log(`Page loaded in ${((Date.now() - startTime) / 1000).toFixed(1)}s`);

        console.log(`Monitoring for 60 seconds...`);

        for (let i = 0; i < 12; i++) {
            await new Promise(r => setTimeout(r, 5000));
            console.log(`   ${((i + 1) * 5)}s...`);
        }

    } catch (error) {
        console.error(`Error: ${error.message}`);
    }

    console.log(`\nCollecting data...`);
    await traceManager.stopTracing();

    const data = await traceManager.getData();

    console.log(`   Trace events: ${data.traces.length}`);
    console.log(`   Injected events: ${data.injected?.eventCount || 0}`);

    const outputPath = path.join(OUTPUT_DIR, label, `${siteId}.json`);
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });

    fs.writeFileSync(outputPath, JSON.stringify({
        url: url,
        label: label,
        siteId: siteId,
        timestamp: new Date().toISOString(),
        traces: data.traces,
        injected: data.injected
    }, null, 2));

    console.log(`Saved to: ${outputPath}`);

    await traceManager.cleanup();
    await browser.close();

    console.log(`Complete!\n`);
}

const args = process.argv.slice(2);

if (args.length < 3) {
    console.log(`
Usage:
  node collect_data.js <url> <label> <site_id>

Examples:
  # Benign sites
  node collect_data.js https://www.wikipedia.org benign wikipedia
  node collect_data.js https://github.com benign github
  node collect_data.js https://stackoverflow.com benign stackoverflow

  # Malicious sites (use simulations)
  node collect_data.js file:///path/to/cryptominer.html malicious miner1
  node collect_data.js file:///path/to/exfiltrator.html malicious exfil1

Labels:
  - benign: Normal websites
  - malicious: Malware simulations

Output:
  ./training_data/<label>/<site_id>.json
`);
    process.exit(1);
}

const [url, label, siteId] = args;

collectSite(url, label, siteId).catch(err => {
    console.error('Fatal error:', err);
    process.exit(1);
});