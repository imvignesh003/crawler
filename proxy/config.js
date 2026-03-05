/**
 * Configuration for Browser Malware Detector
 */

export const config = {
  // ========== TRACING ==========
  tracing: {
    // Categories to trace
    categories: [
      'devtools.timeline',
      'v8.execute',
      'v8.compile',
      'blink.user_timing',
      'scheduler',
      'toplevel',
      'disabled-by-default-v8.cpu_profiler',
      'disabled-by-default-devtools.timeline',
      'disabled-by-default-devtools.timeline.frame',
    ],
    
    // Streaming configuration
    transferMode: 'ReportEvents', // CRITICAL: Must be ReportEvents for streaming
    streamFormat: 'json',
    streamCompression: 'none',
    
    // Buffer sizes
    traceBufferSizeInKb: 4096,
    traceBufferSizeInEvents: 10000,
    
    // Sampling frequency (Hz)
    samplingFrequency: 10000,
  },
  
  // ========== FEATURE EXTRACTION ==========
  features: {
    // Time window size for feature extraction (ms)
    windowSizeMs: 5000,
    
    // Long task threshold (ms)
    longTaskThresholdMs: 50,
    
    // Thresholds for suspicious patterns
    suspiciousThresholds: {
      cpuWithoutUIRatio: 0.7,      // >70% CPU without rendering
      hiddenCpuRatio: 0.5,          // >50% execution while hidden
      wasmCompilations: 1,          // Any WASM compilation is suspicious
      workerCreations: 2,           // >2 workers
      longTaskDuration: 100,        // Tasks >100ms
    }
  },
  
  // ========== ANOMALY DETECTION ==========
  detection: {
    // Training phase
    trainingWindowCount: 20,      // Number of windows to collect for baseline
    
    // Detection thresholds (in standard deviations from baseline)
    thresholds: {
      cpuWithoutUIRatio: {
        multiplier: 3.0,            // 3 std devs
        description: 'CPU time without UI activity'
      },
      longTaskRate: {
        multiplier: 3.0,
        description: 'Long task execution frequency'
      },
      gcPressure: {
        multiplier: 2.5,
        description: 'Garbage collection pressure'
      },
      wasmCompilations: {
        multiplier: 2.0,            // Very sensitive
        description: 'WebAssembly compilation events'
      },
      hiddenCpuRatio: {
        multiplier: 3.0,
        description: 'CPU time while page hidden'
      },
      workerCreations: {
        multiplier: 2.0,
        description: 'Web Worker creation count'
      },
      cpuToNetworkRatio: {
        multiplier: 3.0,
        description: 'CPU time relative to network activity'
      },
    },
    
    // Scoring
    minAnomaliesForAlert: 2,      // Need at least 2 anomalies
    highSeverityScore: 8,         // Score ≥8 triggers kill
    mediumSeverityScore: 5,       // Score ≥5 logs warning
  },
  
  // ========== RABBITMQ ==========
  rabbitmq: {
    url: process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672",
    exchanges: {
      cdp: "cdp.events",
      trace: "trace.events",
    },
    queues: {
      traceRealtime: "trace.realtime",
      cdpEvents: "cdp.events",
      apiCalls: "api.calls",
    }
  },
  
  // ========== NETWORKING ==========
  network: {
    proxyPort: 9223,
    wsTimeout: 30000,             // WebSocket timeout (ms)
  },
  
  // ========== OUTPUT ==========
  output: {
    interceptDir: "./intercept",
    analysisDir: "./analysis",
    
    // File paths
    files: {
      requests: "requests.json",
      responses: "responses.json",
      console: "console.json",
      scripts: "scripts.json",
      apiCalls: "api_calls.json",
      cdpEvents: "cdp_events.json",
      threats: "threats.jsonl",
      features: "features.jsonl",
      baseline: "baseline.json",
    }
  },
  
  // ========== BROWSER ==========
  browser: {
    headless: false,
    slowMo: 0,
    
    args: [
      "--disable-dev-shm-usage",
      "--disable-blink-features=AutomationControlled",
      "--disable-backgrounding-occluded-windows",
      "--disable-renderer-backgrounding",
      "--enable-precise-memory-info",
    ],
    
    // Page navigation
    navigationTimeout: 30000,
    waitUntil: "networkidle2",
  },
  
  // ========== MONITORING ==========
  monitoring: {
    // Statistics reporting interval (ms)
    statsIntervalMs: 30000,
    
    // Log levels
    logLevel: 'info', // 'debug' | 'info' | 'warn' | 'error'
    
    // Progress logging
    traceEventLogInterval: 1000,  // Log every N trace events
    chunkLogInterval: 10,         // Log every N chunks
  }
};

export default config;