#!/usr/bin/env node

import { spawn } from 'child_process';
import { setTimeout } from 'timers/promises';
import amqp from 'amqplib';
import fs from 'fs';

const RABBIT_URL = process.env.RABBIT_URL || "amqp://admin:vignesh@localhost:5672";
const TARGET_URL = process.env.TARGET_URL || "https://www.wikipedia.org";
const MODE = process.env.MODE || "train";

console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║        Browser Malware Detection System v2.0             ║
║                                                           ║
║  Real-time behavioral analysis using Chrome Tracing      ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`);

let analyzer = null;
let detector = null;

// Check RabbitMQ
async function checkRabbit() {
  console.log('📡 Checking RabbitMQ...');
  try {
    const conn = await amqp.connect(RABBIT_URL);
    await conn.close();
    console.log('✅ RabbitMQ is running\n');
    return true;
  } catch (err) {
    console.error('❌ RabbitMQ not available');
    console.log('\n💡 Start RabbitMQ:');
    console.log('   docker run -d --name rabbitmq -p 5672:5672 \\');
    console.log('     -e RABBITMQ_DEFAULT_USER=admin \\');
    console.log('     -e RABBITMQ_DEFAULT_PASS=vignesh \\');
    console.log('     rabbitmq:3-management\n');
    return false;
  }
}

// Cleanup
function cleanup() {
  console.log('\n🧹 Cleaning up...');
  if (detector) detector.kill();
  if (analyzer) analyzer.kill();
  process.exit(0);
}

process.on('SIGINT', cleanup);
process.on('SIGTERM', cleanup);

// Main
async function main() {
  if (!await checkRabbit()) {
    process.exit(1);
  }
  
  fs.mkdirSync('./intercept', { recursive: true });
  fs.mkdirSync('./analysis', { recursive: true });
  
  const hasBaseline = fs.existsSync('./analysis/baseline.json');
  
  console.log('📊 Status:');
  console.log(`   Baseline: ${hasBaseline ? '✅ Found' : '❌ Not found'}`);
  console.log(`   Mode: ${MODE}`);
  console.log(`   Target: ${TARGET_URL}\n`);
  
  if (MODE === 'train') {
    if (hasBaseline) {
      console.log('⚠️  Baseline exists. Delete to retrain:');
      console.log('   rm ./analysis/baseline.json\n');
      process.exit(0);
    }
    
    console.log('📚 TRAINING MODE\n');
    
    // Start analyzer
    console.log('🔬 Starting analyzer...');
    analyzer = spawn('node', ['analyzer.js'], {
      stdio: 'inherit',
      env: { ...process.env, RABBIT_URL }
    });
    
    await setTimeout(2000);
    
    // Start detector
    console.log('🚀 Starting detector...\n');
    detector = spawn('node', ['detector.js'], {
      stdio: 'inherit',
      env: { ...process.env, TARGET_URL, RABBIT_URL }
    });
    
    console.log('💡 Instructions:');
    console.log('   1. Wait for page to load');
    console.log('   2. Visit 20+ trusted sites by changing TARGET_URL');
    console.log('   3. System will auto-compute baseline');
    console.log('   4. Press Ctrl+C when done\n');
    
  } else if (MODE === 'detect') {
    if (!hasBaseline) {
      console.log('❌ No baseline. Run training first:');
      console.log('   MODE=train npm start\n');
      process.exit(1);
    }
    
    console.log('🔍 DETECTION MODE\n');
    
    analyzer = spawn('node', ['analyzer.js'], {
      stdio: 'inherit',
      env: { ...process.env, RABBIT_URL }
    });
    
    await setTimeout(2000);
    
    detector = spawn('node', ['detector.js'], {
      stdio: 'inherit',
      env: { ...process.env, TARGET_URL, RABBIT_URL }
    });
    
    console.log('💡 Monitoring for malicious behavior...\n');
  }
  
  // Keep alive
  await new Promise(() => {});
}

main().catch(err => {
  console.error('❌ Error:', err);
  process.exit(1);
});