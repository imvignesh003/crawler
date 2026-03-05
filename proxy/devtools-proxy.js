import WebSocket, { WebSocketServer } from "ws";
import amqp from "amqplib";

const PROXY_PORT = 9223;
const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const EXCHANGE = "cdp.events";
const TRACE_EXCHANGE = "trace.events";

const CHROME_WS = process.env.CHROME_WS_ENDPOINT;
const SCAN_ID = process.env.SCAN_ID || `scan-${Date.now()}`;

if (!CHROME_WS) {
  console.error("❌ CHROME_WS_ENDPOINT not set");
  process.exit(1);
}

let rabbitChannel;
let chromeSocket;
let puppeteerSocket;

// Statistics
let stats = {
  cdpEvents: 0,
  traceEvents: 0,
  traceChunks: 0,
  apiCalls: 0,
  startTime: Date.now()
};

// ========== RabbitMQ Setup ==========
async function initRabbit() {
  try {
    const conn = await amqp.connect(RABBIT_URL);
    
    // Handle connection errors
    conn.on('error', (err) => {
      console.error('❌ RabbitMQ connection error:', err.message);
    });
    
    conn.on('close', () => {
      console.log('⚠️  RabbitMQ connection closed');
    });
    
    const ch = await conn.createChannel();
    
    // Create exchanges
    await ch.assertExchange(EXCHANGE, "topic", { durable: false });
    await ch.assertExchange(TRACE_EXCHANGE, "topic", { durable: false });
    
    // Create queues for different event types
    await ch.assertQueue('trace.realtime', { durable: false });
    await ch.assertQueue('cdp.events', { durable: false });
    await ch.assertQueue('api.calls', { durable: false });
    
    // Bind queues
    await ch.bindQueue('trace.realtime', TRACE_EXCHANGE, 'trace.chunk');
    await ch.bindQueue('cdp.events', EXCHANGE, 'cdp.#');
    await ch.bindQueue('api.calls', EXCHANGE, 'api.#');
    
    rabbitChannel = ch;
    console.log("✅ RabbitMQ ready");
    
    return ch;
  } catch (err) {
    console.error("❌ RabbitMQ init failed:", err.message);
    process.exit(1);
  }
}

function publish(exchange, routingKey, payload) {
  if (!rabbitChannel) {
    console.warn('⚠️  RabbitMQ channel not ready, dropping message');
    return;
  }
  
  try {
    rabbitChannel.publish(
      exchange,
      routingKey,
      Buffer.from(JSON.stringify(payload)),
      { persistent: false } // Non-persistent for real-time streaming
    );
  } catch (err) {
    console.error('❌ Publish failed:', err.message);
  }
}

// ========== Connect to Chrome ==========
function connectToChrome() {
  console.log(`🔗 Connecting to Chrome at ${CHROME_WS}...`);
  
  chromeSocket = new WebSocket(CHROME_WS, {
    perMessageDeflate: false // Disable compression for lower latency
  });

  chromeSocket.on("open", () => {
    console.log("✅ Connected to Chrome CDP");
  });

  chromeSocket.on("message", (data) => {
    // Forward ALL messages to Puppeteer
    if (puppeteerSocket && puppeteerSocket.readyState === WebSocket.OPEN) {
      puppeteerSocket.send(data);
    }

    // Parse and tap CDP events for RabbitMQ
    try {
      const msg = JSON.parse(data.toString());
      
      // Handle CDP events (method-based notifications)
      if (msg.method) {
        stats.cdpEvents++;
        
        // Special handling for trace events
        if (msg.method === 'Tracing.dataCollected') {
          handleTraceChunk(msg.params);
        } 
        // Other CDP events
        else {
          publish(EXCHANGE, `cdp.${msg.method}`, {
            scanId: SCAN_ID,
            timestamp: Date.now(),
            method: msg.method,
            params: msg.params
          });
        }
        
        // Log important events
        if (msg.method.startsWith('Debugger.') || 
            msg.method.startsWith('Runtime.') ||
            msg.method.startsWith('Network.')) {
          console.log(`📡 CDP: ${msg.method}`);
        }
      }
      
      // Handle CDP responses (id-based)
      else if (msg.id && msg.result) {
        // Responses to commands - usually don't need to publish
        // unless it's a specific command we care about
      }
      
    } catch (err) {
      // Binary data or parse error - just forward it
    }
  });

  chromeSocket.on("error", (err) => {
    console.error("❌ Chrome WebSocket error:", err.message);
  });

  chromeSocket.on("close", () => {
    console.log("⚠️  Chrome disconnected");
    // Could implement reconnection logic here
  });
}

// ========== Handle Trace Chunks ==========
function handleTraceChunk(params) {
  if (!params || !params.value || !Array.isArray(params.value)) {
    return;
  }
  
  stats.traceChunks++;
  stats.traceEvents += params.value.length;
  
  // Publish trace chunk to dedicated exchange
  // This is the CRITICAL path for real-time malware detection
  publish(TRACE_EXCHANGE, 'trace.chunk', {
    scanId: SCAN_ID,
    timestamp: Date.now(),
    chunkId: stats.traceChunks,
    eventCount: params.value.length,
    events: params.value
  });
  
  // Log progress (throttled)
  if (stats.traceChunks % 10 === 0) {
    const elapsed = (Date.now() - stats.startTime) / 1000;
    const eventsPerSec = stats.traceEvents / elapsed;
    console.log(`📊 Trace: ${stats.traceEvents} events (${eventsPerSec.toFixed(0)}/s), ${stats.traceChunks} chunks`);
  }
}

// ========== Puppeteer-facing WebSocket Server ==========
const wss = new WebSocketServer({ 
  port: PROXY_PORT,
  perMessageDeflate: false // Disable compression for lower latency
});

wss.on("connection", (ws) => {
  puppeteerSocket = ws;
  console.log("✅ Puppeteer connected");

  ws.on("message", (data) => {
    // Forward Puppeteer commands to Chrome
    if (chromeSocket && chromeSocket.readyState === WebSocket.OPEN) {
      chromeSocket.send(data);
    }
    
    // Parse commands to track what Puppeteer is doing
    try {
      const msg = JSON.parse(data.toString());
      if (msg.method) {
        // Log important commands
        if (msg.method === 'Tracing.start') {
          console.log('🔍 Tracing.start command sent');
        } else if (msg.method === 'Tracing.end') {
          console.log('🛑 Tracing.end command sent');
        }
      }
    } catch (e) {
      // Ignore parse errors
    }
  });

  ws.on("close", () => {
    puppeteerSocket = null;
    console.log("⚠️  Puppeteer disconnected");
  });

  ws.on("error", (err) => {
    console.error("❌ Puppeteer WebSocket error:", err.message);
  });
});

// ========== Statistics Reporting ==========
setInterval(() => {
  const elapsed = (Date.now() - stats.startTime) / 1000;
  console.log(`
📊 Proxy Statistics (${elapsed.toFixed(0)}s elapsed):
   - CDP Events: ${stats.cdpEvents}
   - Trace Chunks: ${stats.traceChunks}
   - Trace Events: ${stats.traceEvents}
   - Events/sec: ${(stats.traceEvents / elapsed).toFixed(0)}
  `);
}, 30000); // Every 30 seconds

// ========== Graceful Shutdown ==========
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down proxy...');
  
  if (chromeSocket) {
    chromeSocket.close();
  }
  
  if (puppeteerSocket) {
    puppeteerSocket.close();
  }
  
  wss.close(() => {
    console.log('✅ WebSocket server closed');
    process.exit(0);
  });
});

// ========== Boot ==========
(async () => {
  await initRabbit();
  connectToChrome();
  
  console.log(`🚀 DevTools Proxy listening on ws://localhost:${PROXY_PORT}`);
  console.log(`📡 Forwarding to Chrome at ${CHROME_WS}`);
  console.log(`🐰 Publishing to RabbitMQ at ${RABBIT_URL}`);
})();