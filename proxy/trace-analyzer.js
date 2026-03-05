import amqp from "amqplib";
import fs from "fs";
import path from "path";

const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const TRACE_EXCHANGE = "trace.events";
const OUT_DIR = "./analysis";

fs.mkdirSync(OUT_DIR, { recursive: true });

// ========== FEATURE EXTRACTION STATE ==========
class FeatureExtractor {
  constructor(windowSizeMs = 5000) {
    this.windowSizeMs = windowSizeMs;
    this.windows = new Map(); // scanId -> sliding windows
    this.currentWindow = null;
    this.baselineStats = null;
    
    // Feature accumulators
    this.reset();
  }
  
  reset() {
    this.features = {
      // Execution patterns
      totalCpuTime: 0,
      longTaskCount: 0,
      longTaskDuration: 0,
      shortTaskCount: 0,
      
      // JavaScript execution
      scriptEvaluations: 0,
      scriptCompilations: 0,
      microtaskRuns: 0,
      timerFires: 0,
      
      // Async patterns
      asyncTaskCount: 0,
      asyncChainDepth: 0,
      maxAsyncChainDepth: 0,
      
      // GC pressure
      gcCount: 0,
      gcTotalTime: 0,
      gcMajorCount: 0,
      
      // Rendering
      frameCount: 0,
      layoutCount: 0,
      paintCount: 0,
      
      // Network correlation
      networkEventCount: 0,
      
      // Timing
      windowStartTime: 0,
      windowEndTime: 0,
      eventCount: 0,
      
      // Suspicious patterns
      cpuTimeWithoutUI: 0,
      hiddenCpuTime: 0,
      wasmCompilations: 0,
      workerCreations: 0,
    };
    
    this.asyncTasks = new Map(); // Track async task chains
    this.lastEventTime = 0;
  }
  
  // Process a batch of trace events
  processBatch(events, scanId) {
    if (!events || events.length === 0) return null;
    
    // Initialize window if needed
    if (!this.features.windowStartTime) {
      this.features.windowStartTime = events[0].ts || Date.now() * 1000;
    }
    
    for (const event of events) {
      this.processEvent(event);
    }
    
    this.features.windowEndTime = this.lastEventTime;
    this.features.eventCount = events.length;
    
    // Check if window is complete
    const windowDuration = (this.features.windowEndTime - this.features.windowStartTime) / 1000;
    
    if (windowDuration >= this.windowSizeMs) {
      const features = this.computeFeatures();
      this.reset(); // Start new window
      return features;
    }
    
    return null; // Window not complete yet
  }
  
  // Process individual trace event
  processEvent(event) {
    if (!event || !event.name) return;
    
    const ts = event.ts || 0;
    const dur = event.dur || 0;
    this.lastEventTime = ts;
    
    const name = event.name;
    const cat = event.cat || '';
    const ph = event.ph || '';
    
    // ========== TASK EXECUTION ==========
    if (name === 'RunTask' || name === 'ThreadControllerImpl::RunTask') {
      const durationMs = dur / 1000;
      
      if (durationMs > 50) { // Long task threshold
        this.features.longTaskCount++;
        this.features.longTaskDuration += durationMs;
      } else {
        this.features.shortTaskCount++;
      }
      
      this.features.totalCpuTime += durationMs;
    }
    
    // ========== JAVASCRIPT EXECUTION ==========
    if (name === 'EvaluateScript' || name === 'v8.evaluateModule') {
      this.features.scriptEvaluations++;
      this.features.totalCpuTime += dur / 1000;
    }
    
    if (name === 'v8.compile' || name === 'V8.CompileScript') {
      this.features.scriptCompilations++;
    }
    
    if (name === 'RunMicrotasks') {
      this.features.microtaskRuns++;
    }
    
    // ========== TIMERS ==========
    if (name === 'TimerFire' || name === 'FireIdleCallback') {
      this.features.timerFires++;
    }
    
    // ========== ASYNC TASKS ==========
    // Async tasks use flow events (ph: 's', 't', 'f')
    if (ph === 's') { // Start of async task
      const flowId = event.id || event.id2?.local;
      if (flowId) {
        this.asyncTasks.set(flowId, {
          startTime: ts,
          depth: 1,
          parent: null
        });
        this.features.asyncTaskCount++;
      }
    } else if (ph === 't' || ph === 'f') { // Async step or finish
      const flowId = event.id || event.id2?.local;
      if (flowId && this.asyncTasks.has(flowId)) {
        const task = this.asyncTasks.get(flowId);
        task.depth++;
        this.features.maxAsyncChainDepth = Math.max(
          this.features.maxAsyncChainDepth,
          task.depth
        );
        
        if (ph === 'f') {
          this.asyncTasks.delete(flowId);
        }
      }
    }
    
    // ========== GARBAGE COLLECTION ==========
    if (name.includes('GC') || name.includes('MinorGC') || name.includes('MajorGC')) {
      this.features.gcCount++;
      this.features.gcTotalTime += dur / 1000;
      
      if (name.includes('MajorGC')) {
        this.features.gcMajorCount++;
      }
    }
    
    // ========== RENDERING ==========
    if (name === 'Frame') {
      this.features.frameCount++;
    }
    
    if (name === 'Layout' || name === 'UpdateLayoutTree') {
      this.features.layoutCount++;
    }
    
    if (name === 'Paint' || name === 'CompositeLayers') {
      this.features.paintCount++;
    }
    
    // ========== NETWORK ==========
    if (cat.includes('netlog') || cat.includes('network') || 
        name.includes('Resource') || name.includes('HTTP')) {
      this.features.networkEventCount++;
    }
    
    // ========== SUSPICIOUS PATTERNS ==========
    
    // CPU time without rendering (potential crypto-mining)
    if ((name === 'RunTask' || name === 'EvaluateScript') && dur > 0) {
      const durationMs = dur / 1000;
      
      // Check if this task has no associated rendering
      const hasRendering = this.features.frameCount > 0 || 
                          this.features.paintCount > 0 || 
                          this.features.layoutCount > 0;
      
      if (!hasRendering && durationMs > 10) {
        this.features.cpuTimeWithoutUI += durationMs;
      }
    }
    
    // WebAssembly compilation (crypto-mining indicator)
    if (name.includes('wasm') || name.includes('WebAssembly')) {
      this.features.wasmCompilations++;
    }
    
    // Worker creation
    if (name === 'WorkerCreated' || name.includes('DedicatedWorker')) {
      this.features.workerCreations++;
    }
    
    // Hidden/background execution
    if (event.args && event.args.data) {
      if (event.args.data.page_visible === false || 
          event.args.data.is_background === true) {
        this.features.hiddenCpuTime += dur / 1000;
      }
    }
  }
  
  // Compute normalized features for anomaly detection
  computeFeatures() {
    const windowDurationSec = (this.features.windowEndTime - this.features.windowStartTime) / 1000000;
    
    if (windowDurationSec === 0) return null;
    
    // Normalized features (per second)
    const normalized = {
      // Raw features
      ...this.features,
      
      // Normalized rates
      longTaskRate: this.features.longTaskCount / windowDurationSec,
      avgLongTaskDuration: this.features.longTaskCount > 0 
        ? this.features.longTaskDuration / this.features.longTaskCount 
        : 0,
      
      scriptEvalRate: this.features.scriptEvaluations / windowDurationSec,
      timerFireRate: this.features.timerFires / windowDurationSec,
      gcRate: this.features.gcCount / windowDurationSec,
      
      // Ratios
      cpuToNetworkRatio: this.features.networkEventCount > 0
        ? this.features.totalCpuTime / this.features.networkEventCount
        : this.features.totalCpuTime,
      
      cpuWithoutUIRatio: this.features.totalCpuTime > 0
        ? this.features.cpuTimeWithoutUI / this.features.totalCpuTime
        : 0,
      
      hiddenCpuRatio: this.features.totalCpuTime > 0
        ? this.features.hiddenCpuTime / this.features.totalCpuTime
        : 0,
      
      gcPressure: this.features.gcTotalTime / windowDurationSec,
      
      avgAsyncChainDepth: this.features.asyncTaskCount > 0
        ? this.features.maxAsyncChainDepth / this.features.asyncTaskCount
        : 0,
      
      // Metadata
      windowDurationSec,
      timestamp: Date.now(),
    };
    
    return normalized;
  }
}

// ========== ANOMALY DETECTION ==========
class AnomalyDetector {
  constructor() {
    this.baseline = null;
    this.isTraining = true;
    this.trainingWindows = [];
    this.maxTrainingWindows = 20; // Collect 20 windows for baseline
    
    // Thresholds (multiples of baseline std dev)
    this.thresholds = {
      cpuWithoutUIRatio: { mean: 0, std: 0, multiplier: 3.0 },
      longTaskRate: { mean: 0, std: 0, multiplier: 3.0 },
      gcPressure: { mean: 0, std: 0, multiplier: 2.5 },
      wasmCompilations: { mean: 0, std: 0, multiplier: 2.0 },
      hiddenCpuRatio: { mean: 0, std: 0, multiplier: 3.0 },
      workerCreations: { mean: 0, std: 0, multiplier: 2.0 },
      cpuToNetworkRatio: { mean: 0, std: 0, multiplier: 3.0 },
    };
  }
  
  // Add training data
  addTrainingWindow(features) {
    if (!this.isTraining) return;
    
    this.trainingWindows.push(features);
    console.log(`📚 Training: ${this.trainingWindows.length}/${this.maxTrainingWindows} windows collected`);
    
    if (this.trainingWindows.length >= this.maxTrainingWindows) {
      this.computeBaseline();
      this.isTraining = false;
      console.log('✅ Baseline established, switching to detection mode');
    }
  }
  
  // Compute baseline statistics
  computeBaseline() {
    const featureKeys = Object.keys(this.thresholds);
    
    for (const key of featureKeys) {
      const values = this.trainingWindows.map(w => w[key] || 0);
      
      const mean = values.reduce((a, b) => a + b, 0) / values.length;
      const variance = values.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / values.length;
      const std = Math.sqrt(variance);
      
      this.thresholds[key].mean = mean;
      this.thresholds[key].std = std;
      
      console.log(`  ${key}: mean=${mean.toFixed(3)}, std=${std.toFixed(3)}`);
    }
    
    // Save baseline to disk
    fs.writeFileSync(
      path.join(OUT_DIR, 'baseline.json'),
      JSON.stringify({
        timestamp: new Date().toISOString(),
        windowCount: this.trainingWindows.length,
        thresholds: this.thresholds
      }, null, 2)
    );
  }
  
  // Detect anomalies in new features
  detectAnomalies(features) {
    if (this.isTraining) {
      this.addTrainingWindow(features);
      return { isAnomaly: false, anomalies: [], score: 0 };
    }
    
    const anomalies = [];
    let totalScore = 0;
    
    for (const [key, threshold] of Object.entries(this.thresholds)) {
      const value = features[key] || 0;
      const { mean, std, multiplier } = threshold;
      
      // Skip if no variance in training data
      if (std === 0) continue;
      
      // Z-score
      const zscore = Math.abs((value - mean) / std);
      
      if (zscore > multiplier) {
        const severity = Math.min(10, Math.floor(zscore / multiplier * 5));
        
        anomalies.push({
          feature: key,
          value,
          baseline: mean,
          zscore: zscore.toFixed(2),
          severity,
          threshold: multiplier
        });
        
        totalScore += severity;
      }
    }
    
    // Compute aggregate score
    const avgScore = anomalies.length > 0 ? totalScore / anomalies.length : 0;
    const isAnomaly = anomalies.length >= 2 || avgScore >= 7;
    
    return {
      isAnomaly,
      anomalies,
      score: avgScore,
      anomalyCount: anomalies.length
    };
  }
}

// ========== MAIN ANALYZER ==========
const extractor = new FeatureExtractor(5000); // 5-second windows
const detector = new AnomalyDetector();

let totalChunks = 0;
let totalEvents = 0;
let windowsAnalyzed = 0;

async function startAnalyzer() {
  console.log('🔬 Starting Trace Analyzer...');
  
  const conn = await amqp.connect(RABBIT_URL);
  const channel = await conn.createChannel();
  
  await channel.assertQueue('trace.realtime', { durable: false });
  
  console.log('✅ Connected to RabbitMQ, consuming trace events...');
  console.log('📚 Training mode: collecting baseline from benign sites\n');
  
  channel.consume('trace.realtime', (msg) => {
    if (!msg) return;
    
    try {
      const payload = JSON.parse(msg.content.toString());
      const { scanId, events, eventCount } = payload;
      
      totalChunks++;
      totalEvents += eventCount;
      
      // Process events and extract features
      const features = extractor.processBatch(events, scanId);
      
      if (features) {
        windowsAnalyzed++;
        
        // Detect anomalies
        const result = detector.detectAnomalies(features);
        
        // Log results
        if (result.isAnomaly) {
          console.log(`\n🚨 ANOMALY DETECTED (score: ${result.score.toFixed(1)})`);
          console.log(`   Scan: ${scanId}`);
          console.log(`   Anomalies: ${result.anomalyCount}`);
          
          result.anomalies.forEach(a => {
            console.log(`   - ${a.feature}: ${a.value.toFixed(3)} (baseline: ${a.baseline.toFixed(3)}, z-score: ${a.zscore}, severity: ${a.severity})`);
          });
          
          // Save threat report
          const threatReport = {
            scanId,
            timestamp: new Date().toISOString(),
            score: result.score,
            anomalies: result.anomalies,
            features
          };
          
          fs.appendFileSync(
            path.join(OUT_DIR, 'threats.jsonl'),
            JSON.stringify(threatReport) + '\n'
          );
          
          // HIGH SEVERITY - Kill the browser
          if (result.score >= 8) {
            console.log('   🔴 HIGH SEVERITY - Sending kill signal');
            // Here you would send IPC message to main process
            // process.send({ type: 'kill', reason: 'High-severity anomaly detected' });
          }
          
        } else if (!detector.isTraining) {
          console.log(`✓ Window ${windowsAnalyzed}: Normal (score: ${result.score.toFixed(1)})`);
        }
        
        // Save features for analysis
        fs.appendFileSync(
          path.join(OUT_DIR, 'features.jsonl'),
          JSON.stringify(features) + '\n'
        );
      }
      
      // Log progress
      if (totalChunks % 100 === 0) {
        console.log(`📊 Processed ${totalChunks} chunks, ${totalEvents} events, ${windowsAnalyzed} windows`);
      }
      
    } catch (err) {
      console.error('❌ Error processing trace chunk:', err.message);
    }
    
    channel.ack(msg);
  });
  
  console.log('👀 Waiting for trace events...\n');
}

// ========== Statistics ==========
setInterval(() => {
  const mode = detector.isTraining ? 'TRAINING' : 'DETECTION';
  console.log(`\n📊 Analyzer Stats [${mode}]:`);
  console.log(`   Chunks: ${totalChunks}`);
  console.log(`   Events: ${totalEvents}`);
  console.log(`   Windows: ${windowsAnalyzed}`);
  if (detector.isTraining) {
    console.log(`   Training Progress: ${detector.trainingWindows.length}/${detector.maxTrainingWindows}`);
  }
  console.log('');
}, 30000);

// ========== Boot ==========
startAnalyzer().catch(err => {
  console.error('❌ Analyzer failed:', err);
  process.exit(1);
});