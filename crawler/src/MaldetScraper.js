import puppeteer from 'puppeteer';
import config from '../config.js';
import TraceManager from './chrome/TraceManager.js';
import DomainManager from './utils/DomainManager.js';
import fs from 'fs';
import path from 'path';

export default class Scraper {
    constructor(url, scanId = null) {
        this.url = url;
        this.scanId = scanId || `scan-${Math.random().toString(16).slice(2, 10)}`;
        this.browser = null;
        this.page = null;
        this.traceManager = null;
        this.domainManager = new DomainManager();
        this.killed = false;
        this.killReason = '';
        this.skipTracing = false;
    }

    async init() {
        console.log(`[${this.scanId}] Launching browser...`);

        this.browser = await puppeteer.launch({
            headless: config.browser.headless,
            args: config.browser.args,
        });

        this.context = await this.browser.createBrowserContext();
        this.page = await this.context.newPage();

        this.traceManager = new TraceManager(this.page, this.scanId);
        await this.traceManager.init();

        this.traceManager.onKillSignal((reason) => {
            this.killed = true;
            this.killReason = reason;
            console.log(`\n[SCRAPER][${this.scanId}] ASYNC KILL SIGNAL: ${reason}`);
            this.emergencyShutdown();
        });

        if (this.domainManager.isBanned(this.url)) {
            this.killed = true;
            this.killReason = 'Domain is temporarily banned due to repeated malware detections.';
            console.log(`[SCRAPER][${this.scanId}] ABORTING: ${this.killReason}`);
        }

        console.log(`[${this.scanId}] Scraper initialized and connected to hub`);
    }

    async scrape() {
        if (this.killed) return this.getResult(false);

        try {
            this.skipTracing = this.domainManager.shouldSkipTracing(this.url);

            if (this.skipTracing) {
                console.log(`[${this.scanId}] Threshold reached. Skipping Chrome tracing for ${this.url}`);
            } else {
                await this.traceManager.startTracing();
            }

            console.log(`[${this.scanId}] Navigating to: ${this.url}`);
            const start = Date.now();
            await this.page.goto(this.url, {
                waitUntil: 'networkidle2',
                timeout: config.browser.timeout
            });
            const duration = (Date.now() - start) / 1000;
            console.log(`[${this.scanId}] Page loaded in ${duration.toFixed(2)}s`);

            if (!this.skipTracing) {
                console.log(`[${this.scanId}] Monitoring activity (30s)...`);
                await new Promise(resolve => {
                    const timer = setTimeout(resolve, 30000);
                    const checkInterval = setInterval(() => {
                        if (this.killed) {
                            clearTimeout(timer);
                            clearInterval(checkInterval);
                            resolve();
                        }
                    }, 500);
                });

                await this.traceManager.stopTracing();
            } else {
                console.log(`[${this.scanId}] Direct scraping without tracing...`);
                // Add any direct scraping logic if needed, for now just waiting a bit or finishing
                await new Promise(resolve => setTimeout(resolve, 2000));
            }

            this.domainManager.recordScan(this.url);
            const result = this.getResult(true);
            await this.saveResult(result);
            return result;

        } catch (err) {
            console.error(`[${this.scanId}] Scrape failed: ${err.message}`);
            return this.getResult(false);
        } finally {
            await this.cleanup();
        }
    }

    getResult(success) {
        return {
            scanId: this.scanId,
            url: this.url,
            success,
            killed: this.killed,
            killReason: this.killReason,
            timestamp: new Date().toISOString()
        };
    }

    async saveResult(result) {
        if (config.output.directory) {
            const dir = path.join(config.output.directory, this.scanId);
            fs.mkdirSync(dir, { recursive: true });
            fs.writeFileSync(
                path.join(dir, 'result.json'),
                JSON.stringify(result, null, 2)
            );
            console.log(`[${this.scanId}] Results saved to ${dir}`);
        }
    }

    async emergencyShutdown() {
        console.log(`[${this.scanId}] EMERGENCY SHUTDOWN INITIATED`);
        await this.cleanup();
    }

    async cleanup() {
        if (this.traceManager) await this.traceManager.cleanup();
        if (this.browser) await this.browser.close();
    }
}
