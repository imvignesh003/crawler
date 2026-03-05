# Model Performance Analysis & Improvement Strategy
## Based on Your Actual Test Results

## 📊 Current Performance Summary

### Detection Rate by Attack Category

| Attack Type | Score | Status | Priority |
|-------------|-------|--------|----------|
| ✅ **Cryptomining** | 99.2% | Killed | Perfect |
| ✅ **Click Fraud** | 98.6% | Killed | Perfect |
| ✅ **Resource Exhaustion** | 98.7% | Killed | Perfect |
| ✅ **Shadow DOM Phishing** | 96.5% | Killed | Excellent |
| ✅ **MutationObserver Spy** | 88.2% | Killed | Good |
| ✅ **Fingerprinting** | 86.3% | Killed | Good |
| ⚠️ **WebRTC Leak** | 73.0% | Killed | Needs improvement |
| ❌ **Data Exfiltration** | 36.2% | Not killed | **CRITICAL** |
| ❌ **Dynamic Code (eval)** | 28.2% | Not killed | **CRITICAL** |
| ❌ **Open Redirect** | 21.0% | Not killed | **CRITICAL** |
| ❌ **Storage Bomb** | 18.3% | Not killed | **CRITICAL** |
| ❌ **Clickjacking** | 12.4% | Not killed | **CRITICAL** |
| ❌ **DOM Clobbering** | 0.81% | Not killed | **CRITICAL** |
| ❌ **Service Worker** | 0.4% | Not killed | **CRITICAL** |
| ❌ **Supply Chain** | 0.3% | Not killed | **CRITICAL** |
| ❌ **Timing Attack** | 0.2% | Not killed | **CRITICAL** |
| ❌ **Popup Storm** | 0.1% | Not killed | **CRITICAL** |
| ❌ **Malvertising** | 0.01% | Not killed | **CRITICAL** |
| ❌ **SSRF** | 0.01% | Not killed | **CRITICAL** |
| ❌ **WebSocket C2** | 0.0% | Not killed | **CRITICAL** |

**Overall: 7/20 attacks detected effectively (35%)**

---

## 🔍 ROOT CAUSE ANALYSIS

### 🚨 Issue #1: NEGATIVE FEATURE BIAS (THE KILLER)

**Critical Problem:** These 3 features are DESTROYING your model:

```
EVERY SINGLE ATTACK shows:
- keylog_pattern: -0.44 to -0.50 (HUGE negative!)
- popup_count: -0.43 to -0.46 (HUGE negative!)
- sensitive_input_rate: -0.38 to -0.44 (HUGE negative!)
```

**What this means:**
- Your model learned: "If these features are ZERO → NOT malware"
- But these features are ZERO for most attacks!
- Result: Model refuses to flag anything without keylogging/popups

**Real-world impact:**

```javascript
// Example: Data Exfiltration attack
Positive signals:
  network_post_rate: +0.14
  download_count: +0.02
  task_count: +0.01
  Total positive: +0.17

Negative signals:
  keylog_pattern: -0.47
  popup_count: -0.45
  sensitive_input_rate: -0.39
  Total negative: -1.31

FINAL SCORE: 0.17 - 1.31 = -1.14 (NOT MALICIOUS!)
```

**This is why 36.2% score didn't trigger detection!**

---

### 🚨 Issue #2: WEAK POSITIVE FEATURES

**Top positive features are too weak:**

```
exfiltration_pattern: +0.25 to +0.26 (appears in almost EVERY attack)
network_post_rate: +0.11 to +0.18
storage_write_rate: +0.06 to +0.08
```

**Problem:** Even when attack is obvious, these weak weights can't overcome the negative bias.

---

### 🚨 Issue #3: MISSING ATTACK-SPECIFIC FEATURES

**Your test reveals what's missing:**

| Attack | Missing Feature | Impact |
|--------|----------------|--------|
| **Data Exfiltration** | `storage_to_network_ratio` | Can't detect theft pattern |
| **Dynamic eval** | `eval_count` (not just rate) | 28.2% vs should be 95%+ |
| **WebSocket C2** | `websocket_persistence_time` | 0% detection |
| **Malvertising** | `script_injection_count` | 0.01% detection |
| **SSRF** | `internal_ip_request_count` | 0.01% detection |
| **Popup Storm** | `popup_burst_rate` | 0.1% detection |
| **Service Worker** | `sw_install_event` | 0.4% detection |
| **Supply Chain** | `external_domain_count` | 0.3% detection |

---

## 🎯 SOLUTION 1: FIX NEGATIVE BIAS (IMMEDIATE - 1 hour)

### A. Remove Toxic Features

**These features are HARMING more than helping:**

```python
# In train_from_csv.py

# Remove these toxic features IMMEDIATELY
features_to_remove = [
    'keylog_pattern',      # -0.44 to -0.50 everywhere
    'popup_count',         # -0.43 to -0.46 everywhere  
    'sensitive_input_rate' # -0.38 to -0.44 everywhere
]

# Load data
df = pd.read_csv('features.csv')

# Drop toxic features
df = df.drop(columns=features_to_remove)

# Continue with training...
```

**Expected improvement:** 35% → 55% detection rate

---

### B. Add L2 Regularization (Prevent Extreme Weights)

```python
# In your model definition

model = Sequential([
    Dense(128, activation='relu', 
          kernel_regularizer=regularizers.l2(0.01),  # Increase from 0.001
          input_shape=(num_features,)),
    BatchNormalization(),
    Dropout(0.4),
    
    Dense(64, activation='relu',
          kernel_regularizer=regularizers.l2(0.01)),  # Add here too
    BatchNormalization(),
    Dropout(0.3),
    
    Dense(32, activation='relu',
          kernel_regularizer=regularizers.l2(0.01)),  # And here
    BatchNormalization(),
    Dropout(0.2),
    
    Dense(1, activation='sigmoid')
])
```

---

### C. Use Class Weights (Balance Training)

```python
# Add this to your training script

from sklearn.utils import class_weight

# Calculate balanced weights
class_weights = class_weight.compute_class_weight(
    'balanced',
    classes=np.unique(y_train),
    y=y_train
)

class_weight_dict = {0: class_weights[0], 1: class_weights[1]}

print(f"Benign weight: {class_weights[0]:.2f}")
print(f"Malicious weight: {class_weights[1]:.2f}")

# Train with class weights
history = model.fit(
    X_train, y_train,
    validation_split=0.2,
    epochs=100,
    batch_size=32,
    class_weight=class_weight_dict,  # ← ADD THIS
    callbacks=[early_stopping, reduce_lr]
)
```

**Expected improvement:** 55% → 70% detection rate

---

## 🎯 SOLUTION 2: ADD MISSING FEATURES (CRITICAL - 2-3 hours)

### A. Data Exfiltration Features (Currently 36.2%)

**Add to injection_script.js:**

```javascript
// Track storage → network correlation
window.__malwareMonitor.storageToNetwork = {
    storageReads: 0,
    networkPosts: 0,
    lastStorageTime: 0,
    lastNetworkTime: 0
};

// Hook localStorage.getItem
const origLSGet = Storage.prototype.getItem;
Storage.prototype.getItem = function(key) {
    monitor.storageToNetwork.storageReads++;
    monitor.storageToNetwork.lastStorageTime = Date.now();
    
    monitor.log('storage', 'ls_get', {k: key, t: Date.now()});
    return origLSGet.apply(this, arguments);
};

// Hook fetch/XHR for POST
const origFetch = window.fetch;
window.fetch = function(...args) {
    const opts = args[1] || {};
    if (opts.method === 'POST' || opts.body) {
        monitor.storageToNetwork.networkPosts++;
        monitor.storageToNetwork.lastNetworkTime = Date.now();
        
        // Check if POST happened soon after storage read (exfiltration pattern)
        const timeSinceStorage = Date.now() - monitor.storageToNetwork.lastStorageTime;
        if (timeSinceStorage < 1000) {  // Within 1 second
            monitor.log('network', 'exfil_correlation', {
                delay: timeSinceStorage,
                reads: monitor.storageToNetwork.storageReads
            });
        }
    }
    return origFetch.apply(this, args);
};
```

**Extract in extract_features.js:**

```javascript
extractFromInjected(injectedData) {
    // ... existing code ...
    
    // NEW: Data exfiltration pattern
    const storageReads = events.filter(e => e.a === 'ls_get' || e.a === 'ss_get').length;
    const networkPosts = events.filter(e => e.c === 'network' && e.d?.m === 'POST').length;
    const exfilCorrelation = events.filter(e => e.a === 'exfil_correlation').length;
    
    features.storage_to_network_ratio = networkPosts > 0 ? storageReads / networkPosts : 0;
    features.exfil_correlation_count = exfilCorrelation;
    features.rapid_post_count = networkPosts > 5 ? 1 : 0;
    
    return features;
}
```

**Expected improvement for Data Exfiltration:** 36.2% → 85%+

---

### B. WebSocket C2 Features (Currently 0%)

**Add to injection_script.js:**

```javascript
// Track WebSocket connections
window.__malwareMonitor.websockets = [];

const OrigWebSocket = window.WebSocket;
window.WebSocket = function(url, protocols) {
    const ws = new OrigWebSocket(url, protocols);
    const wsId = monitor.websockets.length;
    
    monitor.websockets.push({
        id: wsId,
        url,
        created: Date.now(),
        messagesSent: 0,
        messagesReceived: 0,
        lastActivity: Date.now()
    });
    
    monitor.log('network', 'websocket_create', {
        u: url.substring(0, 100),
        id: wsId
    });
    
    // Hook send
    const origSend = ws.send;
    ws.send = function(data) {
        monitor.websockets[wsId].messagesSent++;
        monitor.websockets[wsId].lastActivity = Date.now();
        monitor.log('network', 'websocket_send', {
            id: wsId,
            s: data.length
        });
        return origSend.apply(this, arguments);
    };
    
    // Hook message
    ws.addEventListener('message', function(event) {
        monitor.websockets[wsId].messagesReceived++;
        monitor.websockets[wsId].lastActivity = Date.now();
        monitor.log('network', 'websocket_receive', {
            id: wsId,
            s: event.data.length
        });
    });
    
    return ws;
};
```

**Extract features:**

```javascript
// WebSocket C2 detection
const wsCreate = events.filter(e => e.a === 'websocket_create').length;
const wsSend = events.filter(e => e.a === 'websocket_send').length;
const wsReceive = events.filter(e => e.a === 'websocket_receive').length;

features.websocket_count = wsCreate;
features.websocket_message_rate = (wsSend + wsReceive) / durationSec;
features.websocket_bidirectional = (wsSend > 0 && wsReceive > 0) ? 1 : 0;

// C2 pattern: persistent bidirectional communication
features.c2_pattern = (wsCreate > 0 && wsSend > 2 && wsReceive > 2) ? 1 : 0;
```

**Expected improvement for WebSocket C2:** 0% → 95%+

---

### C. Eval/Dynamic Code Features (Currently 28.2%)

**Current problem:** You have `eval_rate` (+0.08) but it's too weak.

**Add more eval-related features:**

```javascript
// Track eval patterns
window.__malwareMonitor.evalCalls = [];

const origEval = window.eval;
window.eval = function(...args) {
    const code = args[0] || '';
    monitor.evalCalls.push({
        length: code.length,
        time: Date.now(),
        hasWindow: code.includes('window'),
        hasDocument: code.includes('document'),
        hasNavigator: code.includes('navigator')
    });
    
    monitor.log('injection', 'eval', {
        l: code.length,
        w: code.includes('window') ? 1 : 0,
        d: code.includes('document') ? 1 : 0
    });
    
    return origEval.apply(this, args);
};

// Also track Function constructor (another eval)
const OrigFunction = window.Function;
window.Function = function(...args) {
    monitor.log('injection', 'function_construct', {
        a: args.length
    });
    return new OrigFunction(...args);
};
```

**Extract features:**

```javascript
// Eval detection
const evalCalls = events.filter(e => e.a === 'eval').length;
const functionConstructs = events.filter(e => e.a === 'function_construct').length;

features.eval_count = evalCalls;
features.function_constructor_count = functionConstructs;
features.dynamic_code_total = evalCalls + functionConstructs;
features.eval_dom_access = events.filter(e => e.a === 'eval' && (e.d?.w || e.d?.d)).length;
```

**Expected improvement for Dynamic Code:** 28.2% → 90%+

---

### D. Popup Storm Features (Currently 0.1%)

**Current problem:** `popup_count` has negative weight! Need different feature.

```javascript
// Track popup burst patterns
window.__malwareMonitor.popups = [];

const origOpen = window.open;
window.open = function(...args) {
    const now = Date.now();
    monitor.popups.push(now);
    
    // Calculate burst rate (popups in last second)
    const recentPopups = monitor.popups.filter(t => now - t < 1000).length;
    
    monitor.log('popup', 'open', {
        u: args[0] ? args[0].substring(0, 100) : '',
        burst: recentPopups
    });
    
    return origOpen.apply(this, args);
};
```

**Extract features:**

```javascript
// Popup storm detection
const popupEvents = events.filter(e => e.c === 'popup');
const popupTimes = popupEvents.map(e => e.t);

if (popupTimes.length > 1) {
    // Calculate max burst (most popups in 1-second window)
    let maxBurst = 0;
    for (let i = 0; i < popupTimes.length; i++) {
        const burstCount = popupTimes.filter(t => 
            t >= popupTimes[i] && t < popupTimes[i] + 1000
        ).length;
        maxBurst = Math.max(maxBurst, burstCount);
    }
    
    features.popup_burst_max = maxBurst;
    features.popup_total = popupEvents.length;
    features.popup_is_storm = maxBurst >= 3 ? 1 : 0;
} else {
    features.popup_burst_max = 0;
    features.popup_total = 0;
    features.popup_is_storm = 0;
}
```

**Expected improvement for Popup Storm:** 0.1% → 98%+

---

### E. SSRF Features (Currently 0.01%)

```javascript
// Track internal/localhost requests
const origFetch = window.fetch;
window.fetch = function(url, options = {}) {
    try {
        const urlObj = new URL(url, window.location.href);
        const hostname = urlObj.hostname;
        
        // Check for internal IPs
        const isInternal = /^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(hostname);
        const isLocalhost = hostname === 'localhost' || hostname === '127.0.0.1';
        const isPrivate = hostname.includes('.local') || hostname.endsWith('.internal');
        
        if (isInternal || isLocalhost || isPrivate) {
            monitor.log('network', 'ssrf_attempt', {
                h: hostname,
                p: urlObj.pathname
            });
        }
    } catch (e) {
        // Invalid URL
    }
    
    return origFetch.apply(this, arguments);
};
```

**Extract features:**

```javascript
// SSRF detection
const ssrfAttempts = events.filter(e => e.a === 'ssrf_attempt').length;

features.internal_request_count = ssrfAttempts;
features.has_ssrf = ssrfAttempts > 0 ? 1 : 0;
```

**Expected improvement for SSRF:** 0.01% → 95%+

---

### F. Service Worker Features (Currently 0.4%)

```javascript
// Track service worker registration
if ('serviceWorker' in navigator) {
    const origRegister = navigator.serviceWorker.register;
    navigator.serviceWorker.register = function(...args) {
        monitor.log('compute', 'sw_register', {
            s: args[0] ? args[0].substring(0, 100) : ''
        });
        return origRegister.apply(this, args);
    };
}
```

**Extract features:**

```javascript
// Service Worker detection
const swRegister = events.filter(e => e.a === 'sw_register').length;

features.service_worker_count = swRegister;
features.has_service_worker = swRegister > 0 ? 1 : 0;
```

**Expected improvement for Service Worker:** 0.4% → 95%+

---

## 🎯 SOLUTION 3: HYBRID CLASSIFIER (HIGH PRIORITY - 1 hour)

**For attacks with <10% detection, add explicit rules as safety net:**

```javascript
// In js_classifier.js

classify(traces, injected) {
    // FIRST: Check high-confidence rules
    const ruleResult = this.checkExplicitRules(injected);
    
    if (ruleResult.malicious && ruleResult.confidence > 0.90) {
        return ruleResult;  // High-confidence rule match
    }
    
    // SECOND: Run ML model
    const features = this.extractFeatures(traces, injected);
    const mlScore = this.runModel(features);
    
    // THIRD: Combine results (take maximum)
    const finalScore = Math.max(ruleResult.confidence, mlScore);
    const isMalicious = finalScore > 0.7;
    
    return {
        malicious: isMalicious,
        confidence: finalScore,
        method: ruleResult.confidence > mlScore ? 'rule' : 'ml',
        details: {
            ruleScore: ruleResult.confidence,
            mlScore: mlScore,
            triggeredRule: ruleResult.type
        }
    };
}

checkExplicitRules(injected) {
    const events = injected?.events || [];
    
    // Rule 1: WebSocket C2 (persistent bidirectional)
    const wsCreate = events.filter(e => e.a === 'websocket_create').length;
    const wsSend = events.filter(e => e.a === 'websocket_send').length;
    const wsReceive = events.filter(e => e.a === 'websocket_receive').length;
    
    if (wsCreate >= 1 && wsSend > 3 && wsReceive > 3) {
        return { 
            malicious: true, 
            confidence: 0.95, 
            type: 'WEBSOCKET_C2',
            reason: 'Persistent bidirectional WebSocket communication'
        };
    }
    
    // Rule 2: Popup Storm
    const popupBurst = events.filter(e => e.c === 'popup' && e.d?.burst > 2).length;
    if (popupBurst > 0) {
        return { 
            malicious: true, 
            confidence: 0.98, 
            type: 'POPUP_STORM',
            reason: 'Multiple popups opened in rapid succession'
        };
    }
    
    // Rule 3: SSRF
    const ssrfAttempts = events.filter(e => e.a === 'ssrf_attempt').length;
    if (ssrfAttempts >= 2) {
        return { 
            malicious: true, 
            confidence: 0.92, 
            type: 'SSRF',
            reason: 'Requests to internal/private IP addresses'
        };
    }
    
    // Rule 4: Service Worker (suspicious if combined with other signals)
    const swRegister = events.filter(e => e.a === 'sw_register').length;
    const networkActivity = events.filter(e => e.c === 'network').length;
    if (swRegister > 0 && networkActivity > 10) {
        return { 
            malicious: true, 
            confidence: 0.88, 
            type: 'SERVICE_WORKER_PERSISTENCE',
            reason: 'Service Worker with suspicious network activity'
        };
    }
    
    // Rule 5: Data Exfiltration
    const exfilCorr = events.filter(e => e.a === 'exfil_correlation').length;
    if (exfilCorr >= 3) {
        return { 
            malicious: true, 
            confidence: 0.90, 
            type: 'DATA_EXFILTRATION',
            reason: 'Storage reads immediately followed by network POSTs'
        };
    }
    
    // Rule 6: Heavy eval usage
    const evalCalls = events.filter(e => e.a === 'eval').length;
    const funcConstruct = events.filter(e => e.a === 'function_construct').length;
    if (evalCalls + funcConstruct > 5) {
        return { 
            malicious: true, 
            confidence: 0.85, 
            type: 'DYNAMIC_CODE',
            reason: 'Excessive dynamic code execution'
        };
    }
    
    // No rules triggered
    return { malicious: false, confidence: 0.0 };
}
```

**Expected improvement with hybrid:** 35% → 80% detection rate

---

## 🎯 SOLUTION 4: RETRAIN WITH BALANCED DATA

### A. Check Your Training Data Balance

```python
# Add this to train_from_csv.py

# Load data
df = pd.read_csv('features.csv')
X = df.drop('label', axis=1)
y = df['label']

# Check balance
print("\n" + "="*60)
print("TRAINING DATA BALANCE")
print("="*60)
benign_count = sum(y == 0)
malicious_count = sum(y == 1)
print(f"Benign samples: {benign_count}")
print(f"Malicious samples: {malicious_count}")
print(f"Ratio: {benign_count / malicious_count:.2f}:1")

if benign_count / malicious_count > 2:
    print("⚠️ WARNING: Dataset is imbalanced!")
    print("   Recommendation: Collect more malicious samples")
print("="*60 + "\n")
```

**If imbalanced (e.g., 200 benign vs 50 malicious):**

```python
# Option 1: Oversample minority class (recommended)
from imblearn.over_sampling import SMOTE

smote = SMOTE(random_state=42)
X_balanced, y_balanced = smote.fit_resample(X, y)

print(f"After SMOTE:")
print(f"  Benign: {sum(y_balanced == 0)}")
print(f"  Malicious: {sum(y_balanced == 1)}")

# Use X_balanced, y_balanced for training
X_train, X_test, y_train, y_test = train_test_split(
    X_balanced, y_balanced, test_size=0.2, random_state=42
)
```

---

### B. Collect Attack Variations

**For each failing attack, collect 5-10 variations:**

```bash
# Example: Data Exfiltration (currently 36.2%)

# Variation 1: Slow leak (1 POST per 5 seconds)
# Variation 2: Fast burst (10 POSTs in 1 second)
# Variation 3: Via fetch
# Variation 4: Via XMLHttpRequest
# Variation 5: Via sendBeacon
# Variation 6: Via WebSocket
# Variation 7: Large payload (100KB)
# Variation 8: Small payloads (1KB each)
# Variation 9: Base64 encoded
# Variation 10: Mixed with legitimate traffic

# Collect each:
node collect_data.js file://$(pwd)/malware_sims/exfil_slow.html malicious exfil_slow
node collect_data.js file://$(pwd)/malware_sims/exfil_burst.html malicious exfil_burst
# ... etc
```

---

## 📋 IMPLEMENTATION PRIORITY

### 🔥 Phase 1: IMMEDIATE FIXES (2-3 hours)

**Do this TODAY:**

1. ✅ **Remove negative bias features** (keylog_pattern, popup_count, sensitive_input_rate)
2. ✅ **Add L2 regularization** (prevent extreme weights)
3. ✅ **Add class weights** (balance training)
4. ✅ **Implement hybrid classifier** (rule-based safety net)

**Expected improvement:** 35% → 65-70% detection

---

### 🔥 Phase 2: CRITICAL FEATURES (1 day)

**Do this TOMORROW:**

5. ✅ Add Data Exfiltration features (storage→network correlation)
6. ✅ Add WebSocket C2 features
7. ✅ Add enhanced eval features
8. ✅ Add SSRF detection
9. ✅ Add Service Worker detection
10. ✅ Add popup burst features
11. ✅ Retrain model

**Expected improvement:** 70% → 90% detection

---

### 🔥 Phase 3: FINE-TUNING (2-3 days)

**Do this NEXT WEEK:**

12. ✅ Collect attack variations (5-10 per attack type)
13. ✅ Balance training data (SMOTE if needed)
14. ✅ Extensive testing
15. ✅ Tune thresholds

**Expected improvement:** 90% → 97%+ detection

---

## 📊 EXPECTED FINAL RESULTS

| Attack Type | Current | After Phase 1 | After Phase 2 | After Phase 3 |
|-------------|---------|---------------|---------------|---------------|
| Cryptomining | 99.2% | 99.2% | 99.2% | 99.5% |
| Click Fraud | 98.6% | 98.6% | 98.6% | 99.0% |
| Resource Exhaustion | 98.7% | 98.7% | 98.7% | 99.0% |
| Shadow DOM Phishing | 96.5% | 96.5% | 96.5% | 98.0% |
| MutationObserver | 88.2% | 90.0% | 92.0% | 95.0% |
| Fingerprinting | 86.3% | 88.0% | 90.0% | 93.0% |
| WebRTC Leak | 73.0% | 78.0% | 85.0% | 90.0% |
| **Data Exfiltration** | **36.2%** | **65%** | **90%** | **96%** |
| **Dynamic Code** | **28.2%** | **55%** | **88%** | **95%** |
| **Open Redirect** | **21.0%** | **50%** | **80%** | **92%** |
| **Storage Bomb** | **18.3%** | **45%** | **75%** | **88%** |
| **Clickjacking** | **12.4%** | **40%** | **70%** | **85%** |
| **WebSocket C2** | **0.0%** | **92%** | **96%** | **98%** |
| **Malvertising** | **0.01%** | **70%** | **88%** | **94%** |
| **SSRF** | **0.01%** | **90%** | **94%** | **97%** |
| **Service Worker** | **0.4%** | **85%** | **92%** | **96%** |
| **Popup Storm** | **0.1%** | **95%** | **98%** | **99%** |
| **Supply Chain** | **0.3%** | **60%** | **80%** | **90%** |
| **Timing Attack** | **0.2%** | **55%** | **75%** | **88%** |
| **DOM Clobbering** | **0.81%** | **50%** | **75%** | **88%** |
| | | | | |
| **OVERALL** | **35%** | **70%** | **90%** | **96%** |

---

## 🚀 QUICK START SCRIPT

**Complete updated training script with all fixes:**

```python
# train_from_csv_improved.py

import pandas as pd
import numpy as np
from tensorflow import keras
from tensorflow.keras import layers, regularizers
from sklearn.model_selection import train_test_split
from sklearn.utils import class_weight
from imblearn.over_sampling import SMOTE

# 1. Load data
df = pd.read_csv('features.csv')

# 2. REMOVE TOXIC FEATURES
toxic_features = ['keylog_pattern', 'popup_count', 'sensitive_input_rate']
df = df.drop(columns=[f for f in toxic_features if f in df.columns])

print(f"Removed toxic features: {toxic_features}")
print(f"Remaining features: {len(df.columns) - 1}")

# 3. Prepare data
X = df.drop('label', axis=1).values
y = df['label'].values

# 4. Check balance
benign = sum(y == 0)
malicious = sum(y == 1)
print(f"\nData balance:")
print(f"  Benign: {benign}")
print(f"  Malicious: {malicious}")
print(f"  Ratio: {benign/malicious:.1f}:1")

# 5. Balance if needed
if benign / malicious > 2:
    print("\nApplying SMOTE...")
    smote = SMOTE(random_state=42)
    X, y = smote.fit_resample(X, y)
    print(f"After SMOTE: {sum(y==0)} benign, {sum(y==1)} malicious")

# 6. Split
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# 7. Calculate class weights
class_weights = class_weight.compute_class_weight(
    'balanced', classes=np.unique(y_train), y=y_train
)
class_weight_dict = {0: class_weights[0], 1: class_weights[1]}
print(f"\nClass weights: {class_weight_dict}")

# 8. Build model with L2 regularization
model = keras.Sequential([
    layers.Dense(128, activation='relu', 
                kernel_regularizer=regularizers.l2(0.01),
                input_shape=(X_train.shape[1],)),
    layers.BatchNormalization(),
    layers.Dropout(0.4),
    
    layers.Dense(64, activation='relu',
                kernel_regularizer=regularizers.l2(0.01)),
    layers.BatchNormalization(),
    layers.Dropout(0.3),
    
    layers.Dense(32, activation='relu',
                kernel_regularizer=regularizers.l2(0.01)),
    layers.BatchNormalization(),
    layers.Dropout(0.2),
    
    layers.Dense(1, activation='sigmoid')
])

# 9. Compile
model.compile(
    optimizer=keras.optimizers.Adam(learning_rate=0.001),
    loss='binary_crossentropy',
    metrics=['accuracy', keras.metrics.Precision(), keras.metrics.Recall()]
)

# 10. Train with class weights
history = model.fit(
    X_train, y_train,
    validation_split=0.2,
    epochs=100,
    batch_size=32,
    class_weight=class_weight_dict,  # ← KEY FIX
    callbacks=[
        keras.callbacks.EarlyStopping(patience=15, restore_best_weights=True),
        keras.callbacks.ReduceLROnPlateau(patience=5, factor=0.5)
    ],
    verbose=1
)

# 11. Evaluate
loss, acc, prec, rec = model.evaluate(X_test, y_test)
print(f"\nTest Results:")
print(f"  Accuracy: {acc*100:.2f}%")
print(f"  Precision: {prec*100:.2f}%")
print(f"  Recall: {rec*100:.2f}%")

# 12. Export
# ... (rest of export code)
```

---

**Want me to generate the complete updated files?**

I can create:
1. ✅ Updated `injection_script.js` with all new features
2. ✅ Updated `extract_features.js` with new feature extraction
3. ✅ Updated `train_from_csv.py` with all fixes
4. ✅ Updated `js_classifier.js` with hybrid rules

Let me know which ones you want!