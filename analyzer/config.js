const config = {
    websocket: {
        port: process.env.HUB_PORT || 9224,
        host: process.env.HUB_HOST || '0.0.0.0'
    },
    mlService: {
        url: process.env.ML_SERVICE_URL || 'http://localhost:8000'
    },
    output: {
        directory: process.env.OUTPUT_DIR || './output',
        saveThreats: process.env.SAVE_THREATS === 'true' || true
    },
    severity: {
        killThreshold: parseFloat(process.env.KILL_THRESHOLD) || 6.0
    },
    featureWindow: parseInt(process.env.FEATURE_WINDOW) || 5000,
    domainTracking: {
        scanThreshold: parseInt(process.env.SCAN_THRESHOLD) || 9999,
        banThreshold: parseInt(process.env.BAN_THRESHOLD) || 9999,
        banDurationDays: parseInt(process.env.BAN_DURATION_DAYS) || 10,
        dataFile: process.env.DOMAIN_DATA_FILE || './domain_data.json'
    }
};

export default config;
