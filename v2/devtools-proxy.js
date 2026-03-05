import WebSocket, { WebSocketServer } from "ws";
import amqp from "amqplib";

const PROXY_PORT = 9223;
const RABBIT_URL = "amqp://admin:vignesh@localhost:5672";
const EXCHANGE = "cdp.events";


// Chrome WS endpoint is passed dynamically
const CHROME_WS = process.env.CHROME_WS_ENDPOINT;
if (!CHROME_WS) {
  console.error("CHROME_WS_ENDPOINT not set");
  process.exit(1);
}

let rabbitChannel;
let chromeSocket;
let puppeteerSocket;

// ---------- RabbitMQ ----------
async function initRabbit() {
  const conn = await amqp.connect(RABBIT_URL);
  const ch = await conn.createChannel();
  await ch.assertExchange(EXCHANGE, "topic", { durable: false });
  rabbitChannel = ch;
  console.log("[proxy] RabbitMQ ready");
}

function publish(routingKey, payload) {
  if (!rabbitChannel) return;
  rabbitChannel.publish(
    EXCHANGE,
    routingKey,
    Buffer.from(JSON.stringify(payload))
  );
}

// ---------- Connect to Chrome ----------
function connectToChrome() {
  chromeSocket = new WebSocket(CHROME_WS);

  chromeSocket.on("open", () => {
    console.log("[proxy] Connected to Chrome CDP");
  });

    chromeSocket.on('Debugger.scriptParsed', (params) => {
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

    chromeSocket.on('Runtime.executionContextCreated', (params) => {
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

  chromeSocket.on("message", (data) => {
    // Forward to Puppeteer
    if (puppeteerSocket && puppeteerSocket.readyState === WebSocket.OPEN) {
      puppeteerSocket.send(data);
    }

    // Tap CDP events
    try {
      const msg = JSON.parse(data.toString());
      if (msg.method) {
        publish(`cdp.${msg.method}`, {
          ts: Date.now(),
          method: msg.method,
          params: msg.params
        });
      }
    } catch (_) {}
  });

  chromeSocket.on("close", () => {
    console.log("[proxy] Chrome disconnected");
  });
}

// ---------- Puppeteer-facing WS ----------
const wss = new WebSocketServer({ port: PROXY_PORT });

wss.on("connection", (ws) => {
  puppeteerSocket = ws;
  console.log("[proxy] Puppeteer connected");

  ws.on("message", (data) => {
    // Forward Puppeteer commands to Chrome
    if (chromeSocket && chromeSocket.readyState === WebSocket.OPEN) {
      chromeSocket.send(data);
    }
  });

  ws.on("close", () => {
    puppeteerSocket = null;
    console.log("[proxy] Puppeteer disconnected");
  });
});

// ---------- Boot ----------
await initRabbit();
connectToChrome();

console.log(`[proxy] Listening for Puppeteer on ws://localhost:${PROXY_PORT}`);
