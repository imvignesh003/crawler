const config = {
    server: {
        port: 3001
    },
    output: {
        directory: './output',
        saveTraces: false,
        saveFeatures: false,
        saveThreats: false,
        saveBaseline: false
    },
    websocket: {
        port: process.env.HUB_PORT || 9224,
        host: process.env.HUB_HOST || 'localhost'
    },
    browser: {
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-accelerated-2d-canvas',
            '--disable-gpu',
            '--window-size=1920x1080',
        ],
        headless: true,
        timeout: 30000
    },
    featureWindow: 5000,
    monitoringDuration: 10000, // 10 seconds for benchmarking
    severity: {
        killThreshold: 6.0,
    },
    traceCategories: [
        'devtools.timeline',
        'v8.execute',
        'v8.compile',
        'scheduler',
        'toplevel',
        'disabled-by-default-devtools.timeline',
        'disabled-by-default-devtools.timeline.frame',
        'disabled-by-default-v8.cpu_profiler',
    ],
    domainTracking: {
        scanThreshold: 9999,
        banThreshold: 9999,
        banDurationDays: 10,
        dataFile: './domain_data.json'
    },
    crawler: {
        maxDepth: 8,
        maxPages: 100,
        concurrency: 1
    }
};

export default config;
