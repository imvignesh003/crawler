import amqp from "amqplib";
import fs from "fs";
import path from "path";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const OUT_DIR = "./analysis";
fs.mkdirSync(OUT_DIR, { recursive: true });

// ========== Feature Extractor ==========
class FeatureExtractor {
  constructor(windowMs = 5000) {
    this.windowMs = windowMs;
    this.reset();
  }
  
  reset() {
    this.features = {
      // Execution
      totalCpuTime: 0,
      longTaskCount: 0,
      longTaskDuration: 0,
      
      // JavaScript
      scriptEvals: 0,
      scriptCompiles: 0,
      timerFires: 0,
      
      // GC
      gcCount: 0,
      gcTime: 0,
      
      // Rendering
      frames: 0,
      paints: 0,
      
      // Network
      networkEvents: 0,
      
      // Suspicious
      wasmCount: 0,
      workerCount: 0,
      cpuNoUI: 0,
      
      // Timing
      startTime: 0,
      endTime: 0,
      eventCount: 0,
    };
  }
  
  process(events) {
    if (!events || events.length === 0) return null;
    
    if (this.features.startTime === 0) {
      this.features.startTime = events[0].ts || Date.now() * 1000;
    }
    
    for (const e of events) {
      this.processEvent(e);
    }
    
    this.features.endTime = events[events.length - 1].ts || Date.now() * 1000;
    this.features.eventCount = events.length;
    
    const durationMs = (this.features.endTime - this.features.startTime) / 1000;
    
    if (durationMs >= this.windowMs) {
      const features = this.compute();
      this.reset();
      return features;
    }
    
    return null;
  }
  
  processEvent(e) {
    if (!e || !e.name) return;
    
    const dur = (e.dur || 0) / 1000; // Convert to ms
    
    // Tasks
    if (e.name === 'RunTask' || e.name === 'ThreadControllerImpl::RunTask') {
      if (dur > 50) {
        this.features.longTaskCount++;
        this.features.longTaskDuration += dur;
      }
      this.features.totalCpuTime += dur;
    }
    
    // JavaScript
    if (e.name === 'EvaluateScript' || e.name === 'v8.evaluateModule') {
      this.features.scriptEvals++;
      this.features.totalCpuTime += dur;
      
      // Check if no rendering
      if (this.features.frames === 0) {
        this.features.cpuNoUI += dur;
      }
    }
    
    if (e.name === 'v8.compile' || e.name === 'V8.CompileScript') {
      this.features.scriptCompiles++;
    }
    
    if (e.name === 'TimerFire') {
      this.features.timerFires++;
    }
    
    // GC
    if (e.name.includes('GC') || e.name === 'MinorGC' || e.name === 'MajorGC') {
      this.features.gcCount++;
      this.features.gcTime += dur;
    }
    
    // Rendering
    if (e.name === 'Frame') {
      this.features.frames++;
    }
    
    if (e.name === 'Paint' || e.name === 'CompositeLayers') {
      this.features.paints++;
    }
    
    // Network
    if (e.cat && (e.cat.includes('netlog') || e.cat.includes('devtools.network'))) {
      this.features.networkEvents++;
    }
    
    // WASM
    if (e.name.includes('wasm') || e.name.includes('WebAssembly')) {
      this.features.wasmCount++;
    }
    
    // Workers
    if (e.name === 'WorkerCreated' || e.name.includes('DedicatedWorker')) {
      this.features.workerCount++;
    }
  }
  
  compute() {
    const durationSec = (this.features.endTime - this.features.startTime) / 1000000;
    
    if (durationSec === 0) return null;
    
    return {
      // Raw
      totalCpuTime: this.features.totalCpuTime,
      longTaskCount: this.features.longTaskCount,
      wasmCount: this.features.wasmCount,
      workerCount: this.features.workerCount,
      
      // Rates (per second)
      longTaskRate: this.features.longTaskCount / durationSec,
      scriptEvalRate: this.features.scriptEvals / durationSec,
      timerRate: this.features.timerFires / durationSec,
      gcRate: this.features.gcCount / durationSec,
      
      // Ratios
      cpuNoUIRatio: this.features.totalCpuTime > 0 
        ? this.features.cpuNoUI / this.features.totalCpuTime 
        : 0,
      
      cpuNetworkRatio: this.features.networkEvents > 0
        ? this.features.totalCpuTime / this.features.networkEvents
        : this.features.totalCpuTime,
      
      gcPressure: this.features.gcTime / durationSec,
      
      // Meta
      timestamp: Date.now(),
      durationSec,
    };
  }
}

// ========== Anomaly Detector ==========
class AnomalyDetector {
  constructor() {
    this.baseline = null;
    this.training = true;
    this.trainingData = [];
    this.maxTraining = 20;
    
    this.thresholds = {
      cpuNoUIRatio: { mult: 3.0 },
      longTaskRate: { mult: 3.0 },
      wasmCount: { mult: 2.0 },
      workerCount: { mult: 2.0 },
      cpuNetworkRatio: { mult: 3.0 },
      gcPressure: { mult: 2.5 },
    };
  }
  
  addTraining(features) {
    if (!this.training) return;
    
    this.trainingData.push(features);
    console.log(`📚 Training: ${this.trainingData.length}/${this.maxTraining}`);
    
    if (this.trainingData.length >= this.maxTraining) {
      this.buildBaseline();
      this.training = false;
      console.log('✅ Training complete, now detecting anomalies');
    }
  }
  
  buildBaseline() {
    const stats = {};
    
    for (const key in this.thresholds) {
      const values = this.trainingData.map(d => d[key] || 0);
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
      const std = Math.sqrt(variance);
      
      stats[key] = { mean, std };
      console.log(`  ${key}: mean=${mean.toFixed(3)}, std=${std.toFixed(3)}`);
    }
    
    this.baseline = stats;
    
    fs.writeFileSync(
      path.join(OUT_DIR, 'baseline.json'),
      JSON.stringify({
        timestamp: new Date().toISOString(),
        windowCount: this.trainingData.length,
        baseline: stats
      }, null, 2)
    );
    
    console.log('💾 Baseline saved to analysis/baseline.json');
  }
  
  detect(features) {
    if (this.training) {
      this.addTraining(features);
      return { anomaly: false, score: 0, details: [] };
    }
    
    const anomalies = [];
    let totalScore = 0;
    
    for (const key in this.thresholds) {
      const value = features[key] || 0;
      const { mean, std } = this.baseline[key];
      const { mult } = this.thresholds[key];
      
      if (std === 0) continue;
      
      const zscore = Math.abs((value - mean) / std);
      
      if (zscore > mult) {
        const severity = Math.min(10, Math.floor(zscore / mult * 5));
        
        anomalies.push({
          feature: key,
          value: value.toFixed(3),
          baseline: mean.toFixed(3),
          zscore: zscore.toFixed(2),
          severity
        });
        
        totalScore += severity;
      }
    }
    
    const avgScore = anomalies.length > 0 ? totalScore / anomalies.length : 0;
    const isAnomaly = anomalies.length >= 2 || avgScore >= 7;
    
    return {
      anomaly: isAnomaly,
      score: avgScore,
      details: anomalies
    };
  }
}

// ========== Main ==========
const extractor = new FeatureExtractor(5000);
const detector = new AnomalyDetector();

let totalChunks = 0;
let totalEvents = 0;
let windowCount = 0;

async function start() {
  console.log('🔬 Starting Trace Analyzer...');
  
  const conn = await amqp.connect(RABBIT_URL);
  const ch = await conn.createChannel();
  
  await ch.assertQueue('trace.realtime', { durable: false });
  
  console.log('✅ Connected to RabbitMQ');
  console.log('📚 Training mode: collecting baseline\n');
  
  ch.consume('trace.realtime', (msg) => {
    if (!msg) return;
    
    try {
      const data = JSON.parse(msg.content.toString());
      const { events } = data;
      
      totalChunks++;
      totalEvents += events.length;
      
      const features = extractor.process(events);
      
      if (features) {
        windowCount++;
        
        const result = detector.detect(features);
        
        if (result.anomaly) {
          console.log(`\n🚨 ANOMALY (score: ${result.score.toFixed(1)})`);
          result.details.forEach(d => {
            console.log(`   ${d.feature}: ${d.value} (baseline: ${d.baseline}, z=${d.zscore})`);
          });
          
          fs.appendFileSync(
            path.join(OUT_DIR, 'threats.jsonl'),
            JSON.stringify({ ...result, features, timestamp: new Date().toISOString() }) + '\n'
          );
          
          if (result.score >= 8) {
            console.log('   🔴 HIGH SEVERITY - Would kill browser');
          }
          console.log('');
        } else if (!detector.training) {
          console.log(`✓ Window ${windowCount}: Normal (score: ${result.score.toFixed(1)})`);
        }
        
        fs.appendFileSync(
          path.join(OUT_DIR, 'features.jsonl'),
          JSON.stringify(features) + '\n'
        );
      }
      
      if (totalChunks % 100 === 0) {
        console.log(`📊 ${totalEvents} events, ${totalChunks} chunks, ${windowCount} windows`);
      }
      
    } catch (err) {
      console.error('❌ Error:', err.message);
    }
    
    ch.ack(msg);
  });
  
  console.log('👀 Waiting for trace events...\n');
}

start().catch(err => {
  console.error('❌ Failed:', err);
  process.exit(1);
});