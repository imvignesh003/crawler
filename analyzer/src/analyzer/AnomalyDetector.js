import axios from 'axios';
import http from 'http';
import FeatureExtractor from './FeatureExtractor.js';
import config from '../../config.js';

const axiosInstance = axios.create({
    baseURL: config.mlService.url,
    timeout: 10000,
    httpAgent: new http.Agent({
        keepAlive: false
    })
});

export default class AnomalyDetector {
    constructor() {
        this.malwareThreshold = 0.6;
    }

    async detectAnomalies(features) {
        const featureArray = FeatureExtractor.toFeatureArray(features);

        const payload = { features: featureArray };

        try {
            const response = await this.predictWithRetry(payload);

            const probability = response.data.probability ?? 0;

            console.log(`[DETECTOR] probability: ${probability}`);

            const isMalicious = probability >= this.malwareThreshold;

            console.log(
                `[DETECTOR] Prediction: ${(probability * 100).toFixed(2)}% | Status: ${isMalicious ? 'MALICIOUS' : 'BENIGN'}`
            );

            return {
                isAnomaly: isMalicious,
                anomalies: isMalicious
                    ? [{
                        feature: 'ML_Model',
                        value: probability,
                        threshold: this.malwareThreshold
                    }]
                    : [],
                score: probability * 10,
                probability
            };

        } catch (error) {
            console.error('[DETECTOR] ML service error:', error.code || error.message);

            return {
                isAnomaly: false,
                anomalies: [],
                score: 0,
                probability: null,
                error: 'ML_SERVICE_UNAVAILABLE'
            };
        }
    }

    async predictWithRetry(payload) {
        try {
            return await axiosInstance.post('/predict', payload);
        } catch (error) {
            if (error.code === 'ECONNRESET') {
                console.warn('[DETECTOR] ECONNRESET – retrying once...');
                return await axiosInstance.post('/predict', payload);
            }

            if (error.code === 'ECONNREFUSED') {
                console.error('[DETECTOR] ML service not running.');
            }

            if (error.code === 'ETIMEDOUT') {
                console.error('[DETECTOR] ML service timeout.');
            }

            throw error;
        }
    }
}