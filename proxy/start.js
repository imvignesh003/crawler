#!/usr/bin/env node

/**
 * Quick-start script for Browser Malware Detector
 * Starts all components in correct order
 */

import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';
import fs from 'fs';

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║        Browser Malware Detection System v1.0             ║
║                                                           ║
║  Real-time behavioral analysis using Chrome Tracing      ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`);

// Configuration
const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const TARGET_URL = process.env.TARGET_URL || "https://www.wikipedia.org";
const MODE = process.env.MODE || "train"; // train | detect | test

const components = {
  rabbitmq: null,
  analyzer: null,
  detector: null
};

// ========== Check RabbitMQ ==========
async function checkRabbitMQ() {
  console.log('\n📡 Checking RabbitMQ connection...');
  
  try {
    const amqp = await import('amqplib');
    const conn = await amqp.connect(RABBIT_URL);
    await conn.close();
    console.log('✅ RabbitMQ is running');
    return true;
  } catch (err) {
    console.error('❌ RabbitMQ not available:', err.message);
    console.log('\n💡 Start RabbitMQ with:');
    console.log('   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 \\');
    console.log('     -e RABBITMQ_DEFAULT_USER=admin \\');
    console.log('     -e RABBITMQ_DEFAULT_PASS=vignesh \\');
    console.log('     rabbitmq:3-management\n');
    return false;
  }
}

// ========== Start Analyzer ==========
function startAnalyzer() {
  console.log('\n🔬 Starting Trace Analyzer...');
  
  const analyzer = spawn('node', ['trace-analyzer.js'], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: {
      ...process.env,
      RABBIT_URL
    }
  });
  
  analyzer.on('error', (err) => {
    console.error('❌ Analyzer failed to start:', err.message);
  });
  
  analyzer.on('exit', (code) => {
    if (code !== 0) {
      console.error(`❌ Analyzer exited with code ${code}`);
    }
  });
  
  components.analyzer = analyzer;
  
  return analyzer;
}

// ========== Start Detector ==========
function startDetector(url, isTest = false) {
  console.log(`\n🚀 Starting Browser ${isTest ? '(TEST MODE)' : ''}...`);
  console.log(`   Target: url}`);
  
  const script = isTest ? 'test-malware.js' : 'malware-detector-simple.js';
  
  const detector = spawn('node', [script], {
    stdio: ['inherit', 'inherit', 'inherit'],
    env: {
      ...process.env,
      TARGET_URL: url,
      RABBIT_URL
    }
  });
  
  detector.on('error', (err) => {
    console.error('❌ Detector failed to start:', err.message);
  });
  
  detector.on('exit', (code) => {
    if (code !== 0 && code !== null) {
      console.error(`❌ Detector exited with code ${code}`);
    }
  });
  
  components.detector = detector;
  
  return detector;
}

// ========== Cleanup ==========
function cleanup() {
  console.log('\n🧹 Cleaning up...');
  
  if (components.detector) {
    components.detector.kill();
  }
  
  if (components.analyzer) {
    components.analyzer.kill();
  }
  
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// ========== Main ==========
async function main() {
  // Check dependencies
  const rabbitOk = await checkRabbitMQ();
  if (!rabbitOk) {
    process.exit(1);
  }
  
  // Create output directories
  fs.mkdirSync('./intercept', { recursive: true });
  fs.mkdirSync('./analysis', { recursive: true });
  
  // Check if baseline exists
  const baselinePath = './analysis/baseline.json';
  const hasBaseline = fs.existsSync(baselinePath);
  
  console.log('\n📊 System Status:');
  console.log(`   Baseline: ${hasBaseline ? '✅ Loaded' : '❌ Not found (training required)'}`);
  console.log(`   Mode: ${MODE}`);
  
  if (MODE === 'test') {
    console.log('\n🧪 TEST MODE: Running malware simulation');
    
    // Start analyzer
    startAnalyzer();
    await setTimeout(2000);
    
    // Start test
    startDetector(null, true);
    
  } else if (MODE === 'train') {
    console.log('\n📚 TRAINING MODE: Building baseline from trusted sites');
    
    if (hasBaseline) {
      console.log('⚠️  Baseline already exists. Delete it to retrain.');
      console.log('   rm ./analysis/baseline.json');
      process.exit(0);
    }
    
    // Start analyzer
    startAnalyzer();
    await setTimeout(2000);
    
    // Start detector
    startDetector(TARGET_URL, false);
    
    console.log('\n💡 Training Instructions:');
    console.log('   1. Visit 20+ trusted websites');
    console.log('   2. Analyzer will automatically compute baseline');
    console.log('   3. System switches to detection mode when ready');
    console.log('   4. Press Ctrl+C when training is complete\n');
    
  } else if (MODE === 'detect') {
    console.log('\n🔍 DETECTION MODE: Monitoring for malicious behavior');
    
    if (!hasBaseline) {
      console.log('❌ No baseline found. Run in training mode first:');
      console.log('   MODE=train npm start');
      process.exit(1);
    }
    
    // Start analyzer
    startAnalyzer();
    await setTimeout(2000);
    
    // Start detector
    startDetector(TARGET_URL, false);
    
    console.log('\n💡 Detection Active:');
    console.log('   - Monitoring behavioral patterns');
    console.log('   - Comparing against baseline');
    console.log('   - Will alert on anomalies\n');
    
  } else {
    console.error(`❌ Unknown mode: ${MODE}`);
    console.log('Valid modes: train, detect, test');
    process.exit(1);
  }
  
  // Keep alive
  await new Promise(() => {});
}

main().catch(err => {
  console.error('❌ Fatal error:', err);
  process.exit(1);
});