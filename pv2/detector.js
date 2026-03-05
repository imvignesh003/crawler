import puppeteer from "puppeteer";
import amqp from "amqplib";
import fs from "fs";
import path from "path";

const TARGET_URL = process.env.TARGET_URL || "https://www.wikipedia.org/";
const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const TRACE_EXCHANGE = "trace.events";

const scanId = `scan-${Date.now()}`;
const OUT_DIR = "./intercept";
fs.mkdirSync(OUT_DIR, { recursive: true });

let rabbitChannel = null;
let traceEventCount = 0;
let chunkCount = 0;

// ========== Initialize RabbitMQ ==========
async function initRabbit() {
  try {
    const conn = await amqp.connect(RABBIT_URL);
    const ch = await conn.createChannel();
    
    await ch.assertExchange(TRACE_EXCHANGE, "topic", { durable: false });
    await ch.assertQueue('trace.realtime', { durable: false });
    await ch.bindQueue('trace.realtime', TRACE_EXCHANGE, 'trace.chunk');
    
    rabbitChannel = ch;
    console.log("✅ RabbitMQ connected");
    return ch;
  } catch (err) {
    console.error("❌ RabbitMQ failed:", err.message);
    console.error("💡 Make sure RabbitMQ is running on localhost:5672");
    process.exit(1);
  }
}

// ========== Publish Trace Events ==========
function publishTrace(events) {
  if (!rabbitChannel || !events || events.length === 0) return;
  
  try {
    rabbitChannel.publish(
      TRACE_EXCHANGE,
      'trace.chunk',
      Buffer.from(JSON.stringify({
        scanId,
        timestamp: Date.now(),
        eventCount: events.length,
        events: events
      })),
      { persistent: false }
    );
  } catch (err) {
    console.error('❌ Publish failed:', err.message);
  }
}

// ========== Main ==========
(async () => {
  // Connect to RabbitMQ first
  await initRabbit();
  
  // Launch Chrome
  console.log('🚀 Launching Chrome...');
  const browser = await puppeteer.launch({
    headless: false,
    args: [
      "--disable-dev-shm-usage",
      "--disable-blink-features=AutomationControlled",
    ],
  });

  console.log('✅ Browser version:', await browser.version());

  const page = await browser.newPage();
  const client = await page.createCDPSession();

  // Enable CDP domains
  console.log('⚙️  Enabling CDP domains...');
  await client.send('Runtime.enable');
  await client.send('Debugger.enable');
  await client.send('Network.enable');
  
  // ========== START TRACING (CORRECT SYNTAX) ==========
  console.log('🔍 Starting Chrome Tracing...');
  
  try {
    // Use traceConfig ONLY (not categories+traceConfig)
    await client.send('Tracing.start', {
      traceConfig: {
        recordMode: 'recordContinuously',
        includedCategories: [
          'devtools.timeline',
          'v8.execute',
          'v8.compile',
          'scheduler',
          'toplevel',
          'disabled-by-default-v8.cpu_profiler',
        ]
      },
      transferMode: 'ReportEvents',  // Enable streaming
      streamFormat: 'json',
    });
    
    console.log('✅ Tracing started in streaming mode');
  } catch (err) {
    console.error('❌ Tracing failed:', err.message);
    await browser.close();
    process.exit(1);
  }

  // ========== HANDLE TRACE EVENTS ==========
  client.on('Tracing.dataCollected', (params) => {
    if (!params || !params.value || !Array.isArray(params.value)) return;
    
    const eventCount = params.value.length;
    traceEventCount += eventCount;
    chunkCount++;
    
    // Publish to RabbitMQ
    publishTrace(params.value);
    
    // Log progress every 10 chunks
    if (chunkCount % 10 === 0) {
      const rate = (traceEventCount / ((Date.now() - startTime) / 1000)).toFixed(0);
      console.log(`📊 ${traceEventCount} events (${rate}/s), ${chunkCount} chunks`);
    }
  });

  client.on('Tracing.tracingComplete', () => {
    console.log('✅ Tracing complete');
  });

  // ========== INJECT API MONITORS ==========
  await page.evaluateOnNewDocument(() => {
    window.__apiCalls = [];
    
    // WebAssembly
    const origWasm = WebAssembly.instantiate;
    WebAssembly.instantiate = function(...args) {
      window.__apiCalls.push({ type: 'wasm', time: Date.now() });
      console.log('[API] WebAssembly.instantiate');
      return origWasm.apply(this, args);
    };
    
    // Worker
    const OrigWorker = window.Worker;
    window.Worker = function(url) {
      window.__apiCalls.push({ type: 'worker', url, time: Date.now() });
      console.log('[API] Worker created:', url);
      return new OrigWorker(url);
    };
    
    // Fetch
    const origFetch = window.fetch;
    window.fetch = function(...args) {
      window.__apiCalls.push({ type: 'fetch', url: args[0], time: Date.now() });
      return origFetch.apply(this, args);
    };
    
    console.log('[MONITOR] API hooks ready');
  });

  // ========== NAVIGATE ==========
  console.log(`🌐 Loading: ${TARGET_URL}`);
  
  const startTime = Date.now();
  
  try {
    await page.goto(TARGET_URL, {
      waitUntil: 'networkidle2',
      timeout: 30000
    });
    
    console.log('✅ Page loaded');
    
    // Monitor for 60 seconds
    console.log('👀 Collecting trace data for 60 seconds...');
    
    await new Promise(resolve => {
      const timer = setTimeout(() => {
        console.log('\n⏱️  60 seconds complete');
        resolve();
      }, 60000);
      
      process.on('SIGINT', () => {
        clearTimeout(timer);
        console.log('\n🛑 Interrupted');
        resolve();
      });
    });
    
  } catch (err) {
    console.error('❌ Error:', err.message);
  }

  // ========== CLEANUP ==========
  console.log('\n🧹 Stopping tracing...');
  await client.send('Tracing.end');
  
  // Wait for final events
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  console.log('\n📊 Final Statistics:');
  console.log(`   Total events: ${traceEventCount}`);
  console.log(`   Total chunks: ${chunkCount}`);
  console.log(`   Duration: ${((Date.now() - startTime) / 1000).toFixed(1)}s`);
  
  await browser.close();
  console.log('✅ Done');
  
  process.exit(0);
})();