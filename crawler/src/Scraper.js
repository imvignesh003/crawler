import puppeteer from 'puppeteer';
import config from '../config.js';
import TraceManager from './chrome/TraceManager.js';
import DomainManager from './utils/DomainManager.js';
import ScoreAggregator from './utils/ScoreAggregator.js';
import fs from 'fs';
import path from 'path';

export default class Scraper {
    constructor(url, browser, page, scanId = null, hubPort = config.websocket.port) {
        this.url = url;
        this.scanId = scanId || `scan-${Math.random().toString(16).slice(2, 10)}`;
        this.browser = browser;
        this.page = page;
        this.hubPort = hubPort;
        this.traceManager = null;
        this.domainManager = new DomainManager();
        this.probabilities = [];
        this.killed = false;
        this.killReason = '';
        this.skipTracing = false;
    }

    async init() {
        try {
            if (!this.page) throw new Error('Page instance is required');

            this.traceManager = new TraceManager(this.page, this.scanId, this.hubPort);
            await this.traceManager.init();

            this.traceManager.onKillSignal((reason) => {
                this.killed = true;
                this.killReason = reason;
                console.log(`\n[SCRAPER][${this.scanId}] ASYNC KILL SIGNAL: ${reason}`);
                this.emergencyShutdown();
            });

            this.traceManager.onPrediction((prob) => {
                this.probabilities.push(prob);
            });

            if (this.domainManager.isBanned(this.url)) {
                this.killed = true;
                this.killReason = 'Domain is temporarily banned due to repeated malware detections.';
                console.log(`[SCRAPER][${this.scanId}] ABORTING: ${this.killReason}`);
            }

            console.log(`[${this.scanId}] Scraper initialized for ${this.url}`);
        } catch (err) {
            console.error(`[${this.scanId}] Initialization failed: ${err.message}`);
            await this.cleanup();
            throw err;
        }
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

            // Extract links for crawling
            const links = await this.extractLinks();

            if (!this.skipTracing) {
                console.log(`[${this.scanId}] Monitoring activity (${config.monitoringDuration / 1000}s)...`);
                await new Promise(resolve => {
                    const timer = setTimeout(() => {
                        clearInterval(checkInterval); // Fix: clear interval on normal completion
                        resolve();
                    }, config.monitoringDuration);
                    const checkInterval = setInterval(() => {
                        if (this.killed) {
                            clearTimeout(timer);
                            clearInterval(checkInterval);
                            resolve();
                        }
                    }, 500);
                });

                // stopTracing now waits for child to confirm + final data flush
                await this.traceManager.stopTracing();
            } else {
                console.log(`[${this.scanId}] Direct scraping without tracing...`);
                await new Promise(resolve => setTimeout(resolve, 2000));
            }

            this.domainManager.recordScan(this.url);

            if (this.killed) {
                this.domainManager.recordMalware(this.url);
            }

            const securityStats = ScoreAggregator.aggregatePageScore(this.probabilities);
            const result = this.getResult(true);
            result.links = links;
            result.securityStats = securityStats;
            await this.saveResult(result);
            return result;

        } catch (err) {
            console.error(`[${this.scanId}] Scrape failed: ${err.message}`);
            return this.getResult(false);
        } finally {
            await this.cleanup();
        }
    }

    async extractLinks() {
        try {
            return await this.page.evaluate(() => {
                return Array.from(document.querySelectorAll('a'))
                    .map(a => a.href)
                    .filter(href => href.startsWith('http'));
            });
        } catch (e) {
            console.error(`[${this.scanId}] Link extraction failed: ${e.message}`);
            return [];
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
            if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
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
        if (this.traceManager) {
            await this.traceManager.cleanup();
            this.traceManager = null;
        }
    }
}
