import puppeteer from 'puppeteer';
import Scraper from './Scraper.js';
import config from '../config.js';
import ScoreAggregator from './utils/ScoreAggregator.js';
import ReportGenerator from './utils/ReportGenerator.js';
import TraceConsumer from './analyzer/TraceConsumer.js';
import path from 'path';

export default class Crawler {
    constructor(seedUrl) {
        this.seedUrl = this.normalizeUrl(seedUrl);
        this.queue = [{ url: this.seedUrl, depth: 0 }];
        this.visited = new Set();
        this.results = [];
        this.maxDepth = config.crawler.maxDepth;
        this.maxPages = config.crawler.maxPages;
        this.pagesCrawled = 0;

        try {
            const host = new URL(this.seedUrl).hostname;
            const parts = host.split('.');
            if (parts.length >= 2) {
                if (parts.length >= 3 && parts[parts.length - 2].length <= 3 && (parts[parts.length - 1].length <= 3)) {
                    this.baseDomain = parts.slice(-3).join('.');
                } else {
                    this.baseDomain = parts.slice(-2).join('.');
                }
            } else {
                this.baseDomain = host;
            }
        } catch (e) {
            this.baseDomain = '';
        }
        console.log(`[CRAWLER] Base domain identified: ${this.baseDomain}`);

        // Bayesian belief state
        this.bayesianBelief = { alpha: 1, beta: 1 };
        this.bayesianSequence = [];
    }

    normalizeUrl(url) {
        try {
            const u = new URL(url);
            u.hash = '';
            return u.toString().replace(/\/$/, "");
        } catch (e) {
            return url;
        }
    }

    isSameDomain(url) {
        try {
            const host = new URL(url).hostname;
            return host === this.baseDomain || host.endsWith('.' + this.baseDomain);
        } catch (e) {
            return false;
        }
    }

    /**
     * Atomically dequeues the next valid URL to crawl.
     * All checks and reservations happen synchronously (no await)
     * so Node's single-threaded event loop guarantees atomicity.
     */
    dequeueNext() {
        if (this.pagesCrawled >= this.maxPages) return null;

        while (this.queue.length > 0) {
            const item = this.queue.shift();
            const normalized = this.normalizeUrl(item.url);

            if (this.visited.has(normalized)) continue;
            if (!this.isSameDomain(normalized)) continue;

            this.visited.add(normalized);
            this.pagesCrawled++;

            return { url: normalized, depth: item.depth };
        }

        return null;
    }

    async run() {
        console.log(`\n[CRAWLER] Starting synchronous crawler for: ${this.seedUrl}`);
        console.log(`[CRAWLER] Scope: ${this.baseDomain}`);

        let browser = null;
        let hub = null;

        try {
            browser = await puppeteer.launch({
                headless: config.browser.headless,
                args: config.browser.args,
            });

            console.log(`[CRAWLER] Browser ready: version: ${await browser.version()}`);

            // Optional external Hub
            let hubPort = config.websocket.port;
            if (process.env.USE_EXTERNAL_HUB === 'true') {
                console.log(`[CRAWLER] Using external Hub at ${config.websocket.host}:${hubPort}`);
            } else {
                // Single TraceConsumer hub for all pages
                hub = new TraceConsumer(0);
                hubPort = await hub.start();
                console.log(`[CRAWLER] Browser + Hub ready (port ${hubPort})`);
            }

            while (this.pagesCrawled < this.maxPages) {
                const item = this.dequeueNext();
                if (!item) break;

                const { url, depth } = item;
                console.log(`[CRAWLER] Crawling (${this.pagesCrawled}/${this.maxPages}): ${url}`);

                const page = await browser.newPage();
                try {
                    const scraper = new Scraper(url, browser, page, null, hubPort);
                    await scraper.init();
                    const result = await scraper.scrape();

                    this.results.push(result);

                    // Update Bayesian belief
                    const prob = result.securityStats?.score || 0;
                    this.bayesianBelief = ScoreAggregator.updateBayesianBelief(this.bayesianBelief, prob);

                    const currentMetrics = ScoreAggregator.calculateBayesianMetrics(this.bayesianBelief);
                    this.bayesianSequence.push({
                        step: this.results.length,
                        url,
                        pageProb: prob,
                        domainProb: currentMetrics.probability,
                        variance: currentMetrics.variance
                    });

                    if (!result.killed && depth < this.maxDepth) {
                        const newLinks = result.links || [];
                        for (const link of newLinks) {
                            const normalizedLink = this.normalizeUrl(link);
                            if (!this.visited.has(normalizedLink) && this.isSameDomain(normalizedLink)) {
                                this.queue.push({ url: normalizedLink, depth: depth + 1 });
                            }
                        }
                    }
                } catch (err) {
                    console.error(`[CRAWLER] Error on ${url}: ${err.message}`);
                } finally {
                    await page.close().catch(() => { });
                }
            }
        } catch (err) {
            console.error(`[CRAWLER] Fatal: ${err.message}`);
        } finally {
            if (hub) hub.stop();
            if (browser) await browser.close().catch(() => { });
            console.log(`[CRAWLER] Finished. Total pages crawled: ${this.results.length}`);
        }

        const pageScores = this.results.map(r => r.securityStats?.score || 0);
        const domainAnalysis = ScoreAggregator.analyzeDomainScores(pageScores) || {
            mean: 0, stdDev: 0, median: 0, mad: 0, iqr: 0,
            outliers: { zScore: [], mad: [], iqr: [] }
        };

        const bayesian = ScoreAggregator.calculateBayesianMetrics(this.bayesianBelief);
        domainAnalysis.bayesian = {
            ...bayesian,
            belief: this.bayesianBelief,
            sequence: this.bayesianSequence
        };

        return { results: this.results, domainAnalysis };
    }

}
