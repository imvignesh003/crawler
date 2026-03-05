import { WebSocketServer } from 'ws';
import FeatureExtractor from '../analyzer/FeatureExtractor.js';
import AnomalyDetector from '../analyzer/AnomalyDetector.js';
import DomainManager from '../utils/DomainManager.js';
import config from '../../config.js';
import fs from 'fs';
import path from 'path';

export default class TraceConsumer {
    constructor(port = config.websocket.port) {
        this.port = port;
        this.wss = null;
        this.scans = new Map();
        this.domainManager = new DomainManager();
        this.stats = {
            totalChunks: 0,
            totalEvents: 0,
            activeScans: 0,
            anomaliesDetected: 0
        };
    }

    async start() {
        return new Promise((resolve, reject) => {
            this.wss = new WebSocketServer({ port: this.port });

            this.wss.on('connection', (ws, req) => {
                const ip = req.socket.remoteAddress;
                console.log(`[ANALYZER] New scraper connection from ${ip}`);

                let currentScanId = null;

                ws.on('message', (data) => {
                    const msg = this.handleIncomingMessage(data, ws);
                    if (msg && msg.type === 'init') {
                        currentScanId = msg.scanId;
                    }
                });

                ws.on('close', () => {
                    if (currentScanId) {
                        console.log(`[ANALYZER] Scraper disconnected: ${currentScanId}`);
                        this.scans.delete(currentScanId);
                        this.stats.activeScans = this.scans.size;
                    }
                });

                ws.on('error', (err) => {
                    console.error(`[ANALYZER] WebSocket error:`, err.message);
                });
            });

            this.wss.on('listening', () => {
                const actualPort = this.wss.address().port;
                this.port = actualPort;
                console.log(`[ANALYZER] Hub listening on ws://localhost:${this.port}`);
                resolve(this.port);
            });

            this.wss.on('error', (err) => {
                reject(err);
            });
        });
    }

    handleIncomingMessage(data, ws) {
        try {
            const message = JSON.parse(data.toString());
            const { type, scanId } = message;

            if (type === 'init') {
                this.initializeScan(scanId, message.url, ws);
                return message;
            }

            if (type === 'data_chunk') {
                this.processDataChunk(scanId, message);
                return message;
            }

            if (type === 'trace_events') {
                this.processDataChunk(scanId, { traces: message.events });
                return message;
            }
        } catch (e) {
            console.error('[ANALYZER] Failed to process message:', e.message);
        }
        return null;
    }

    initializeScan(scanId, url, ws) {
        console.log(`[ANALYZER] Initializing analysis for scan: ${scanId} (${url})`);

        this.scans.set(scanId, {
            extractor: new FeatureExtractor(config.featureWindow),
            detector: new AnomalyDetector(),
            ws: ws,
            url: url,
            chunks: 0,
            events: 0,
            windows: 0
        });

        this.stats.activeScans = this.scans.size;
    }

    processDataChunk(scanId, data) {
        const scan = this.scans.get(scanId);
        if (!scan) return;

        scan.chunks++;
        const traceCount = data.traces ? data.traces.length : 0;
        scan.events += traceCount;
        this.stats.totalChunks++;
        this.stats.totalEvents += traceCount;

        const features = scan.extractor.processBatch(data);

        if (features) {
            scan.windows++;
            this.analyzeFeatures(scanId, features);
        }
    }

    async analyzeFeatures(scanId, features) {
        const scan = this.scans.get(scanId);
        if (!scan) return;

        const result = await scan.detector.detectAnomalies(features);

        // Always send the prediction back to the scraper for statistical aggregation
        if (scan.ws.readyState === 1) {
            scan.ws.send(JSON.stringify({
                type: 'prediction',
                probability: result.probability,
                scanId: scanId
            }));
        }

        if (result.isAnomaly) {
            this.stats.anomaliesDetected++;
            console.log(`   [ANALYZER] Alert for Scan: ${scanId} (${scan.url})`);

            this.logThreat(scanId, result, features);

            if (result.score >= config.severity.killThreshold) {
                console.log(` HIGH SEVERITY - [DISABLED KILL] would send kill signal to ${scanId}`);
                if (scan.ws.readyState === 1) {
                    scan.ws.send(JSON.stringify({
                        type: 'kill',
                        reason: `High-probability malware detected (${(result.probability * 100).toFixed(1)}%)`,
                        scanId: scanId
                    }));
                }

                // Record malware detection for domain banning
                this.domainManager.recordMalware(scan.url);
            }
        }
    }

    logThreat(scanId, result, features) {
        if (config.output.saveThreats) {
            const threatFile = path.join(config.output.directory, 'threats.jsonl');
            fs.mkdirSync(config.output.directory, { recursive: true });
            fs.appendFileSync(
                threatFile,
                JSON.stringify({
                    scanId,
                    timestamp: new Date().toISOString(),
                    score: result.score,
                    probability: result.probability,
                    anomalies: result.anomalies,
                    features,
                }) + '\n'
            );
        }
    }

    getStats() {
        return {
            ...this.stats,
            scans: Array.from(this.scans.entries()).map(([id, s]) => ({
                id,
                url: s.url,
                chunks: s.chunks,
                events: s.events,
                windows: s.windows,
                training: 'done'
            }))
        };
    }

    stop() {
        if (this.wss) this.wss.close();
    }
}
