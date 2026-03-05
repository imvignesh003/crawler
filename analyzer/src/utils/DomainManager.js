import fs from 'fs';
import path from 'path';
import config from '../../config.js';

let _instance = null;

export default class DomainManager {
    constructor() {
        // Singleton: return existing instance if available.
        // Prevents concurrent file I/O corruption when multiple
        // Scraper instances across parallel workers write to the same JSON file.
        if (_instance) {
            return _instance;
        }

        this.dataFile = path.resolve(config.domainTracking.dataFile);
        this.data = this.loadData();
        _instance = this;
    }

    loadData() {
        if (fs.existsSync(this.dataFile)) {
            try {
                const content = fs.readFileSync(this.dataFile, 'utf8');
                return JSON.parse(content);
            } catch (error) {
                console.error(`[DOMAIN-MANAGER] Error loading data: ${error.message}`);
                return {};
            }
        }
        return {};
    }

    saveData() {
        try {
            fs.writeFileSync(this.dataFile, JSON.stringify(this.data, null, 2));
        } catch (error) {
            console.error(`[DOMAIN-MANAGER] Error saving data: ${error.message}`);
        }
    }

    getDomainKey(url) {
        try {
            const domain = new URL(url).hostname;
            return domain;
        } catch (error) {
            return url;
        }
    }

    getDomainData(url) {
        const key = this.getDomainKey(url);
        if (!this.data[key]) {
            this.data[key] = {
                scanCount: 0,
                malwareCount: 0,
                lastMalwareTimestamp: null,
                isBanned: false,
                banExpiresAt: null
            };
        }
        return this.data[key];
    }

    recordScan(url) {
        const domainData = this.getDomainData(url);
        this.checkBanStatus(url);
        domainData.scanCount++;
        this.saveData();
    }

    recordMalware(url) {
        const domainData = this.getDomainData(url);
        domainData.malwareCount++;
        domainData.lastMalwareTimestamp = new Date().toISOString();

        if (domainData.malwareCount >= config.domainTracking.banThreshold) {
            domainData.isBanned = true;
            const expires = new Date();
            expires.setDate(expires.getDate() + config.domainTracking.banDurationDays);
            domainData.banExpiresAt = expires.toISOString();
            console.log(`[DOMAIN-MANAGER] Banning domain: ${this.getDomainKey(url)} until ${domainData.banExpiresAt}`);
        }
        this.saveData();
    }

    checkBanStatus(url) {
        const domainData = this.getDomainData(url);
        if (domainData.isBanned && domainData.banExpiresAt) {
            const expires = new Date(domainData.banExpiresAt);
            if (new Date() > expires) {
                console.log(`[DOMAIN-MANAGER] Ban expired for domain: ${this.getDomainKey(url)}. Resetting counts.`);
                domainData.isBanned = false;
                domainData.banExpiresAt = null;
                domainData.malwareCount = 0;
                domainData.scanCount = 0;
            }
        }
        return domainData.isBanned;
    }

    shouldSkipTracing(url) {
        const domainData = this.getDomainData(url);

        if (this.checkBanStatus(url)) {
            return false;
        }

        return domainData.scanCount >= config.domainTracking.scanThreshold;
    }

    isBanned(url) {
        return this.checkBanStatus(url);
    }
}
