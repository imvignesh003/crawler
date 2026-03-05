import puppeteer, { Tracing } from "puppeteer";
import { spawn } from "child_process";
import fs from "fs";
import path from "path";

const TARGET_URL = "https://www.wikipedia.org/";

const scanId = `scan-${Date.now()}`;

const OUT_DIR = "./intercept";
fs.mkdirSync(OUT_DIR, { recursive: true });

const REQUESTS_FILE = path.join(OUT_DIR, "requests.json");
const RESPONSES_FILE = path.join(OUT_DIR, "responses.json");
const CONSOLE_FILE = path.join(OUT_DIR, "console.json");
const SCRIPTS_FILE = path.join(OUT_DIR, "scripts.json");
const API_CALLS_FILE = path.join(OUT_DIR, "api_calls.json");
const CDP_EVENTS_FILE = path.join(OUT_DIR, "cdp_events.json");
const THREATS_FILE = path.join(OUT_DIR, "threats.json");

let requestCounter = 0;
const requestIdMap = new WeakMap();

const requests = [];
const responses = [];
const consoleLogs = [];
const scripts = [];
const apiCalls = [];
const cdpEvents = [];
const threats = [];

let killed = false;

async function killContext(context, reason = "unknown") {
  if (killed) return;
  killed = true;
  console.log(`KILLING CONTEXT: ${reason}`);
  threats.push({
    scanId,
    timestamp: new Date().toISOString(),
    reason,
    action: "killed"
  });
  await context.close();
}


const THREAT_PATTERNS = {
  cryptomining: {
    apis: ['WebAssembly.instantiate', 'Worker', 'hardwareConcurrency'],
    severity: 9,
    threshold: 3
  },
  dataExfiltration: {
    apis: ['localStorage.getItem', 'sessionStorage.getItem', 'document.cookie', 'fetch', 'XMLHttpRequest'],
    severity: 8,
    threshold: 4
  },
  fingerprinting: {
    apis: ['HTMLCanvasElement.toDataURL', 'WebGLRenderingContext.getParameter', 'AudioContext'],
    severity: 6,
    threshold: 2
  },
  botDetection: {
    apis: ['webdriver', 'callPhantom', '_phantom', 'domAutomation'],
    severity: 5,
    threshold: 1
  }
};

const apiPatternMatches = new Map();

function analyzeApiCall(apiCall) {
  const { api, feature } = apiCall;
  
  for (const [threatType, pattern] of Object.entries(THREAT_PATTERNS)) {
    if (!apiPatternMatches.has(threatType)) {
      apiPatternMatches.set(threatType, new Set());
    }
    
    const matches = apiPatternMatches.get(threatType);
    
    for (const patternApi of pattern.apis) {
      if (api.includes(patternApi) || feature.includes(patternApi)) {
        matches.add(patternApi);
        
        if (matches.size >= pattern.threshold) {
          const threat = {
            scanId,
            timestamp: new Date().toISOString(),
            type: threatType,
            severity: pattern.severity,
            matchedApis: Array.from(matches),
            triggeringCall: apiCall
          };
          
          console.log(`THREAT DETECTED: ${threatType} (severity: ${pattern.severity})`);
          threats.push(threat);
          
          if (pattern.severity >= 8) {
            return true; 
          }
        }
      }
    }
  }
  
  return false;
}

(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 1,
    args: [
      "--disable-dev-shm-usage",
      "--disable-blink-features=AutomationControlled"
    ]
  });

  console.log('version: ', await browser.version());
  const wsEndpoint = browser.wsEndpoint();
  console.log("Chrome WS:", wsEndpoint);

  const proxy = spawn(
    "node",
    ["devtools-proxy.js"],
    {
      stdio: "inherit",
      env: {
        ...process.env,
        CHROME_WS_ENDPOINT: wsEndpoint
      }
    }
  );
  setTimeout(()=>{}, 300);

  browser = await puppeteer.connect({
    browserWSEndpoint: "ws://127.0.0.1:9223"
  });



  const context = await browser.createBrowserContext();
  killed = false;

  const page = await context.newPage();

  const client = await page.createCDPSession();

  
  
  await client.send('Runtime.enable');
  await client.send('Debugger.enable');
  await client.send('Network.enable');
  await client.send('Profiler.enable');
  await client.send('Performance.enable');
  
  console.log('CDP domains enabled');

  client.on('Debugger.scriptParsed', (params) => {
    const scriptRecord = {
      scanId,
      timestamp: new Date().toISOString(),
      scriptId: params.scriptId,
      url: params.url,
      startLine: params.startLine,
      startColumn: params.startColumn,
      endLine: params.endLine,
      endColumn: params.endColumn,
      executionContextId: params.executionContextId,
      hash: params.hash,
      length: params.length
    };
    
    scripts.push(scriptRecord);
    
    cdpEvents.push({
      scanId,
      timestamp: new Date().toISOString(),
      event: 'scriptParsed',
      data: scriptRecord
    });
    
    console.log(`[CDP:SCRIPT] ${params.url || 'inline'} (${params.length} bytes)`);
  });
  
//   client.on('Runtime.consoleAPICalled', (params) => {
//     cdpEvents.push({
//       scanId,
//       timestamp: new Date().toISOString(),
//       event: 'consoleAPICalled',
//       data: {
//         type: params.type,
//         args: params.args.map(arg => arg.value),
//         stackTrace: params.stackTrace
//       }
//     });
//   });
  
  client.on('Runtime.executionContextCreated', (params) => {
    cdpEvents.push({
      scanId,
      timestamp: new Date().toISOString(),
      event: 'executionContextCreated',
      data: {
        id: params.context.id,
        origin: params.context.origin,
        name: params.context.name
      }
    });
    
    console.log(`[CDP:CONTEXT] Created: ${params.context.origin}`);
  });

  await page.evaluateOnNewDocument(() => {
    window.__apiMonitor = {
      calls: [],
      
      log: function(category, api, details) {
        const call = {
          timestamp: Date.now(),
          category,
          api,
          details,
          stack: new Error().stack
        };
        this.calls.push(call);
        
        console.log('[API_CALL]', JSON.stringify(call));
      }
    };

    const originalFetch = window.fetch;
    window.fetch = function(...args) {
      window.__apiMonitor.log('network', 'fetch', {
        url: args[0],
        options: args[1]
      });
      return originalFetch.apply(this, args);
    };
    
    const OriginalXHR = window.XMLHttpRequest;
    window.XMLHttpRequest = function() {
      const xhr = new OriginalXHR();
      
      const originalOpen = xhr.open;
      xhr.open = function(method, url, ...rest) {
        window.__apiMonitor.log('network', 'XMLHttpRequest.open', {
          method,
          url
        });
        return originalOpen.apply(this, [method, url, ...rest]);
      };
      
      const originalSend = xhr.send;
      xhr.send = function(data) {
        window.__apiMonitor.log('network', 'XMLHttpRequest.send', {
          data: data ? data.length : 0
        });
        return originalSend.apply(this, arguments);
      };
      
      return xhr;
    };
    
    const OriginalWebSocket = window.WebSocket;
    window.WebSocket = function(url, protocols) {
      window.__apiMonitor.log('network', 'WebSocket', {
        url,
        protocols
      });
      return new OriginalWebSocket(url, protocols);
    };
    
    const originalSendBeacon = navigator.sendBeacon;
    if (originalSendBeacon) {
      navigator.sendBeacon = function(url, data) {
        window.__apiMonitor.log('network', 'navigator.sendBeacon', {
          url,
          dataSize: data ? data.length : 0
        });
        return originalSendBeacon.apply(this, arguments);
      };
    }
    

    const originalLocalStorageGetItem = Storage.prototype.getItem;
    Storage.prototype.getItem = function(key) {
      window.__apiMonitor.log('storage', 'localStorage.getItem', { key });
      return originalLocalStorageGetItem.apply(this, arguments);
    };
    
    const originalLocalStorageSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
      window.__apiMonitor.log('storage', 'localStorage.setItem', {
        key,
        valueSize: value ? value.length : 0
      });
      return originalLocalStorageSetItem.apply(this, arguments);
    };


    const cookieDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', {
      get: function() {
        window.__apiMonitor.log('storage', 'document.cookie.get', {});
        return cookieDescriptor.get.call(this);
      },
      set: function(value) {
        window.__apiMonitor.log('storage', 'document.cookie.set', {
          valueSize: value ? value.length : 0
        });
        return cookieDescriptor.set.call(this, value);
      }
    });
    

    const OriginalWorker = window.Worker;
    window.Worker = function(scriptURL, options) {
      window.__apiMonitor.log('worker', 'Worker', {
        scriptURL,
        options
      });
      return new OriginalWorker(scriptURL, options);
    };
    
    if (window.SharedWorker) {
      const OriginalSharedWorker = window.SharedWorker;
      window.SharedWorker = function(scriptURL, options) {
        window.__apiMonitor.log('worker', 'SharedWorker', {
          scriptURL,
          options
        });
        return new OriginalSharedWorker(scriptURL, options);
      };
    }
    

    
    const originalWasmInstantiate = WebAssembly.instantiate;
    WebAssembly.instantiate = function(...args) {
      window.__apiMonitor.log('wasm', 'WebAssembly.instantiate', {
        bufferSize: args[0] ? args[0].byteLength : 0
      });
      return originalWasmInstantiate.apply(this, args);
    };
    
    const originalWasmCompile = WebAssembly.compile;
    WebAssembly.compile = function(...args) {
      window.__apiMonitor.log('wasm', 'WebAssembly.compile', {
        bufferSize: args[0] ? args[0].byteLength : 0
      });
      return originalWasmCompile.apply(this, args);
    };
    

    
    const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function(...args) {
      window.__apiMonitor.log('canvas', 'HTMLCanvasElement.toDataURL', {
        type: args[0]
      });
      return originalToDataURL.apply(this, args);
    };
    
    const originalGetImageData = CanvasRenderingContext2D.prototype.getImageData;
    CanvasRenderingContext2D.prototype.getImageData = function(...args) {
      window.__apiMonitor.log('canvas', 'CanvasRenderingContext2D.getImageData', {
        x: args[0],
        y: args[1],
        width: args[2],
        height: args[3]
      });
      return originalGetImageData.apply(this, args);
    };
    

    
    const originalGetParameter = WebGLRenderingContext.prototype.getParameter;
    WebGLRenderingContext.prototype.getParameter = function(pname) {
      window.__apiMonitor.log('webgl', 'WebGLRenderingContext.getParameter', {
        parameter: pname
      });
      return originalGetParameter.apply(this, arguments);
    };
    

    
    if (window.AudioContext || window.webkitAudioContext) {
      const OriginalAudioContext = window.AudioContext || window.webkitAudioContext;
      const AudioContextWrapper = function(...args) {
        window.__apiMonitor.log('audio', 'AudioContext', {});
        return new OriginalAudioContext(...args);
      };
      AudioContextWrapper.prototype = OriginalAudioContext.prototype;
      window.AudioContext = AudioContextWrapper;
    }
    
    const hwConcurrency = navigator.hardwareConcurrency;
    Object.defineProperty(navigator, 'hardwareConcurrency', {
      get: function() {
        window.__apiMonitor.log('navigator', 'navigator.hardwareConcurrency', {
          value: hwConcurrency
        });
        return hwConcurrency;
      }
    });
    
    if (navigator.getBattery) {
      const originalGetBattery = navigator.getBattery;
      navigator.getBattery = function() {
        window.__apiMonitor.log('navigator', 'navigator.getBattery', {});
        return originalGetBattery.apply(this, arguments);
      };
    }

    
    if (navigator.geolocation) {
      const originalGetCurrentPosition = navigator.geolocation.getCurrentPosition;
      navigator.geolocation.getCurrentPosition = function(...args) {
        window.__apiMonitor.log('geolocation', 'geolocation.getCurrentPosition', {});
        return originalGetCurrentPosition.apply(this, args);
      };
    }
    
    
    if (window.Notification) {
      const OriginalNotification = window.Notification;
      window.Notification = function(...args) {
        window.__apiMonitor.log('notification', 'Notification', {
          title: args[0]
        });
        return new OriginalNotification(...args);
      };
      window.Notification.requestPermission = OriginalNotification.requestPermission;
    }

    const screenWidth = screen.width;
    Object.defineProperty(screen, 'width', {
      get: function() {
        window.__apiMonitor.log('screen', 'screen.width', { value: screenWidth });
        return screenWidth;
      }
    });
    

    const botArtifacts = [
      'webdriver',
      'callPhantom',
      '_phantom',
      'domAutomation',
      'domAutomationController',
      '__nightmare',
      '__selenium',
      'callSelenium'
    ];
    
    botArtifacts.forEach(artifact => {
      const descriptor = Object.getOwnPropertyDescriptor(window, artifact);
      if (descriptor) {
        window.__apiMonitor.log('bot_artifact', `window.${artifact}`, {
          exists: true,
          value: window[artifact]
        });
      }
    });
    
    
    const originalLocationHref = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
    Object.defineProperty(location, 'href', {
      get: function() {
        window.__apiMonitor.log('navigation', 'location.href.get', {});
        return originalLocationHref.get.call(this);
      },
      set: function(value) {
        window.__apiMonitor.log('navigation', 'location.href.set', {
          url: value
        });
        return originalLocationHref.set.call(this, value);
      }
    });
    
    console.log('[MONITOR] API hooks initialized');
  });

  
  await page.setRequestInterception(true);

  page.on("request", req => {
    const requestId = ++requestCounter;
    requestIdMap.set(req, requestId);

    const record = {
      scanId,
      requestId,
      timestamp: new Date().toISOString(),
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType(),
      headers: req.headers(),
      postData: req.postData() || null
    };

    console.log(
      `[REQUEST] #${requestId} ${req.method()} ${req.resourceType()} ${req.url()}`
    );

    requests.push(record);
    req.continue();
  });

  page.on("response", async res => {
    const req = res.request();
    const requestId = requestIdMap.get(req) || null;

    let size = null;
    try {
      const buffer = await res.buffer();
      size = buffer.length;
    } catch (_) {}

    const record = {
      scanId,
      requestId,
      timestamp: new Date().toISOString(),
      url: res.url(),
      status: res.status(),
      statusText: res.statusText(),
      resourceType: req.resourceType(),
      headers: res.headers(),
      size
    };

    console.log(
      `[RESPONSE] #${requestId} ${res.status()} ${req.resourceType()} ${res.url()} (${size} bytes)`
    );

    responses.push(record);
  });

  // page.on("console", msg => {
  //   const text = msg.text();
    
  //   if (text.startsWith('[API_CALL]')) {
  //     try {
  //       const apiCall = JSON.parse(text.substring(10));
        
  //       const record = {
  //         scanId,
  //         timestamp: new Date().toISOString(),
  //         category: apiCall.category,
  //         api: apiCall.api,
  //         feature: `${apiCall.category}.${apiCall.api}`,
  //         details: apiCall.details,
  //         stack: apiCall.stack
  //       };
        
  //       apiCalls.push(record);
        
  //       console.log(`[API] ${record.feature}`, record.details);
        
  //       const shouldKill = analyzeApiCall(record);
  //       if (shouldKill) {
  //         killContext(context, `High-severity threat detected: ${record.feature}`);
  //       }
  //     } catch (e) {
  //     }
  //   }
    
  //   const record = {
  //     scanId,
  //     timestamp: new Date().toISOString(),
  //     type: msg.type(),
  //     text: msg.text(),
  //     url: page.url(),
  //     args: msg.args().length
  //   };

  //   console.log(`[CONSOLE:${msg.type()}]`, msg.text());
  //   consoleLogs.push(record);
  // });

  page.on("pageerror", err => {
    const record = {
      scanId,
      timestamp: new Date().toISOString(),
      type: "pageerror",
      message: err.message,
      stack: err.stack || null,
      url: page.url()
    };

    console.error("[PAGE ERROR]", err.message);
    consoleLogs.push(record);
  });

  try {
    await page.goto(TARGET_URL, {
      waitUntil: "networkidle2",
      timeout: 30000
    });
    
    const pageApiCalls = await page.evaluate(() => {
      return window.__apiMonitor ? window.__apiMonitor.calls : [];
    });
    
    console.log(`\nCaptured ${pageApiCalls.length} API calls from page`);
    
  } catch (err) {
    console.error("[NAV ERROR]", err.message);
  }
  
  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(requests, null, 2));
  fs.writeFileSync(RESPONSES_FILE, JSON.stringify(responses, null, 2));
  fs.writeFileSync(CONSOLE_FILE, JSON.stringify(consoleLogs, null, 2));
  fs.writeFileSync(SCRIPTS_FILE, JSON.stringify(scripts, null, 2));
  fs.writeFileSync(API_CALLS_FILE, JSON.stringify(apiCalls, null, 2));
  fs.writeFileSync(CDP_EVENTS_FILE, JSON.stringify(cdpEvents, null, 2));
  fs.writeFileSync(THREATS_FILE, JSON.stringify(threats, null, 2));
  

  console.log(`Requests   → ${REQUESTS_FILE} (${requests.length})`);
  console.log(`Responses  → ${RESPONSES_FILE} (${responses.length})`);
  console.log(`Console    → ${CONSOLE_FILE} (${consoleLogs.length})`);
  console.log(`Scripts    → ${SCRIPTS_FILE} (${scripts.length})`);
  console.log(`API Calls  → ${API_CALLS_FILE} (${apiCalls.length})`);
  console.log(`CDP Events → ${CDP_EVENTS_FILE} (${cdpEvents.length})`);
  console.log(`Threats    → ${THREATS_FILE} (${threats.length})`);
  

  console.log(`Total API calls: ${apiCalls.length}`);
  console.log(`Total scripts: ${scripts.length}`);
  console.log(`Total threats: ${threats.length}`);
  
  if (threats.length > 0) {
    console.log("\nTHREATS DETECTED:");
    threats.forEach(t => {
      console.log(`   - ${t.type} (severity: ${t.severity})`);
    });
  }

  if (!killed) await context.close();
  await browser.close();
  await proxy.kill();
})();