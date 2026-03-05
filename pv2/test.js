import puppeteer from "puppeteer";
import amqp from "amqplib";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const TRACE_EXCHANGE = "trace.events";

const scanId = `test-${Date.now()}`;

let rabbitChannel = null;
let traceEventCount = 0;

async function initRabbit() {
  const conn = await amqp.connect(RABBIT_URL);
  const ch = await conn.createChannel();
  await ch.assertExchange(TRACE_EXCHANGE, "topic", { durable: false });
  await ch.assertQueue('trace.realtime', { durable: false });
  await ch.bindQueue('trace.realtime', TRACE_EXCHANGE, 'trace.chunk');
  rabbitChannel = ch;
  console.log("✅ RabbitMQ connected");
}

function publishTrace(events) {
  if (!rabbitChannel || !events) return;
  rabbitChannel.publish(
    TRACE_EXCHANGE,
    'trace.chunk',
    Buffer.from(JSON.stringify({
      scanId,
      timestamp: Date.now(),
      eventCount: events.length,
      events
    })),
    { persistent: false }
  );
}

const MALICIOUS_HTML = `
<!DOCTYPE html>
<html>
<head><title>Crypto Miner Test</title></head>
<body>
  <h1>Simulated Crypto Mining</h1>
  <div id="status">Starting...</div>
  
  <script>
    async function init() {
      const status = document.getElementById('status');
      status.textContent = 'Compiling WASM...';
      
      // WASM compilation
      const wasmBytes = new Uint8Array([0,97,115,109,1,0,0,0]);
      try {
        await WebAssembly.instantiate(wasmBytes);
      } catch(e) {}
      
      // Create workers
      const workerCode = \\\`
        self.onmessage = () => {
          let x = 0;
          for(let i = 0; i < 10000000; i++) {
            x += Math.sqrt(i);
          }
          self.postMessage(x);
        };
      \\\`;
      
      const blob = new Blob([workerCode], {type: 'application/javascript'});
      const url = URL.createObjectURL(blob);
      
      // Spawn 4 workers
      for(let i = 0; i < 4; i++) {
        new Worker(url);
      }
      
      status.textContent = 'Mining...';
      
      // Heavy computation loop
      setInterval(() => {
        let hash = 0;
        for(let i = 0; i < 5000000; i++) {
          hash = (hash * 31 + i) % 1000000007;
        }
        
        // Minimal network activity
        if(Math.random() < 0.01) {
          fetch('/ping', {method: 'POST', body: hash}).catch(()=>{});
        }
      }, 100);
    }
    
    setTimeout(init, 500);
  </script>
</body>
</html>
`;

(async () => {
  await initRabbit();
  
  console.log('🧪 Starting malware simulation...');
  
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--disable-dev-shm-usage"]
  });

  const page = await browser.newPage();
  const client = await page.createCDPSession();

  await client.send('Runtime.enable');
  await client.send('Debugger.enable');
  
  console.log('🔍 Starting tracing...');
  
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
    transferMode: 'ReportEvents',
    streamFormat: 'json',
  });

  client.on('Tracing.dataCollected', (params) => {
    if (params?.value) {
      traceEventCount += params.value.length;
      publishTrace(params.value);
    }
  });

  console.log('🌐 Loading malicious page...');
  
  await page.setContent(MALICIOUS_HTML);
  
  console.log('✅ Malicious behavior active');
  console.log('⏱️  Monitoring for 30 seconds...\n');
  console.log('🔬 Analyzer should detect:');
  console.log('   - High CPU without rendering');
  console.log('   - WASM compilation');
  console.log('   - Multiple workers');
  console.log('   - High CPU-to-network ratio\n');
  
  await new Promise(r => setTimeout(r, 30000));
  
  await client.send('Tracing.end');
  
  console.log(`\n📊 Collected ${traceEventCount} trace events`);
  console.log('✅ Test complete');
  
  await browser.close();
  process.exit(0);
})();