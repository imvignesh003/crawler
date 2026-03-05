export const MALWARE_MONITOR_INJECTION = `
(function() {
    
    window.__malwareMonitor = {
        startTime: Date.now(),
        events: [],
        
        
        log: function(category, action, details) {
            this.events.push({
                t: Date.now() - this.startTime,  
                c: category,                      
                a: action,                        
                d: details || {}                  
            });
        }
    };
    
    const monitor = window.__malwareMonitor;
    
    
    
    const origLSGet = Storage.prototype.getItem;
    Storage.prototype.getItem = function(key) {
        monitor.log('storage', 'ls_get', {k: key});
        return origLSGet.apply(this, arguments);
    };
    
    
    const origLSSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function(key, value) {
        monitor.log('storage', 'ls_set', {k: key, s: value.length});
        return origLSSet.apply(this, arguments);
    };
    
    
    const origSSGet = sessionStorage.constructor.prototype.getItem;
    sessionStorage.constructor.prototype.getItem = function(key) {
        monitor.log('storage', 'ss_get', {k: key});
        return origSSGet.apply(this, arguments);
    };
    
    
    const cookieDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    if (cookieDesc) {
        Object.defineProperty(document, 'cookie', {
            get: function() {
                monitor.log('storage', 'cookie_get', {});
                return cookieDesc.get.call(this);
            },
            set: function(value) {
                monitor.log('storage', 'cookie_set', {s: value.length});
                return cookieDesc.set.call(this, value);
            }
        });
    }
    
    
    const origFetch = window.fetch;
    window.fetch = function(...args) {
        const url = args[0];
        const opts = args[1] || {};
        monitor.log('network', 'fetch', {
            u: typeof url === 'string' ? url.substring(0, 100) : '[Request]',
            m: opts.method || 'GET',
            b: opts.body ? 1 : 0
        });
        return origFetch.apply(this, args);
    };
    
    
    const OrigXHR = window.XMLHttpRequest;
    window.XMLHttpRequest = function() {
        const xhr = new OrigXHR();
        const origOpen = xhr.open;
        const origSend = xhr.send;
        
        let method, url;
        
        xhr.open = function(m, u, ...rest) {
            method = m;
            url = u;
            return origOpen.apply(this, [m, u, ...rest]);
        };
        
        xhr.send = function(data) {
            monitor.log('network', 'xhr', {
                u: url ? url.substring(0, 100) : '',
                m: method || 'GET',
                b: data ? 1 : 0
            });
            return origSend.apply(this, arguments);
        };
        
        return xhr;
    };
    
    
    const OrigWS = window.WebSocket;
    window.WebSocket = function(url, protocols) {
        monitor.log('network', 'websocket', {u: url.substring(0, 100)});
        return new OrigWS(url, protocols);
    };
    
    
    if (navigator.sendBeacon) {
        const origBeacon = navigator.sendBeacon;
        navigator.sendBeacon = function(url, data) {
            monitor.log('network', 'beacon', {
                u: url.substring(0, 100),
                s: data ? data.size || data.length : 0
            });
            return origBeacon.apply(this, arguments);
        };
    }
    
    
    document.addEventListener('click', function(e) {
        const target = e.target.closest('a[download], a[href*="download"]');
        if (target) {
            monitor.log('download', 'link_click', {
                u: target.href.substring(0, 100),
                f: target.getAttribute('download') || ''
            });
        }
    }, true);
    
    
    const origOpen = window.open;
    window.open = function(...args) {
        monitor.log('popup', 'open', {
            u: args[0] ? args[0].substring(0, 100) : '',
            f: args[1] || ''
        });
        return origOpen.apply(this, args);
    };
    
    
    const origCreateElement = document.createElement;
    document.createElement = function(tag) {
        const el = origCreateElement.call(this, tag);
        
        if (tag.toLowerCase() === 'iframe') {
            monitor.log('iframe', 'create', {});
            
            const origSetAttr = el.setAttribute;
            el.setAttribute = function(name, value) {
                if (name === 'src') {
                    monitor.log('iframe', 'src_set', {u: value.substring(0, 100)});
                }
                return origSetAttr.apply(this, arguments);
            };
        }
        
        return el;
    };
    
    
    let lastInputTime = 0;
    let inputCount = 0;
    
    document.addEventListener('input', function(e) {
        const now = Date.now();
        
        if (e.target.type === 'password' || e.target.type === 'email') {
            monitor.log('form', 'sensitive_input', {
                type: e.target.type
            });
        }
        
        if (now - lastInputTime < 100) {
            inputCount++;
        } else {
            inputCount = 0;
        }
        
        if (inputCount > 5) {
            monitor.log('form', 'rapid_monitor', {});
            inputCount = 0;
        }
        
        lastInputTime = now;
    }, true);
    
    
    const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
    HTMLCanvasElement.prototype.toDataURL = function(...args) {
        monitor.log('fingerprint', 'canvas_todataurl', {
            type: args[0] || 'image/png'
        });
        return origToDataURL.apply(this, args);
    };
    
    const origToBlob = HTMLCanvasElement.prototype.toBlob;
    HTMLCanvasElement.prototype.toBlob = function(...args) {
        monitor.log('fingerprint', 'canvas_toblob', {});
        return origToBlob.apply(this, args);
    };
    
    
    if (window.WebGLRenderingContext) {
        const origGetParam = WebGLRenderingContext.prototype.getParameter;
        WebGLRenderingContext.prototype.getParameter = function(pname) {
            
            if (pname === 0x1F00 || pname === 0x1F01 || pname === 0x9246) {
                monitor.log('fingerprint', 'webgl_getparam', {p: pname});
            }
            return origGetParam.apply(this, arguments);
        };
    }
    
    
    const origEval = window.eval;
    window.eval = function(...args) {
        monitor.log('injection', 'eval', {
            l: args[0] ? args[0].length : 0
        });
        return origEval.apply(this, args);
    };
    
    
    const OrigWorker = window.Worker;
    window.Worker = function(scriptURL, options) {
        monitor.log('compute', 'worker_create', {
            u: typeof scriptURL === 'string' ? scriptURL.substring(0, 100) : '[Blob]'
        });
        return new OrigWorker(scriptURL, options);
    };
    
    
    const origWasmInstantiate = WebAssembly.instantiate;
    WebAssembly.instantiate = function(...args) {
        monitor.log('compute', 'wasm_instantiate', {
            s: args[0] ? args[0].byteLength || 0 : 0
        });
        return origWasmInstantiate.apply(this, args);
    };
    
    const origWasmCompile = WebAssembly.compile;
    WebAssembly.compile = function(...args) {
        monitor.log('compute', 'wasm_compile', {
            s: args[0] ? args[0].byteLength || 0 : 0
        });
        return origWasmCompile.apply(this, args);
    };
    
    
    let navigationCount = 0;
    const origAssign = Location.prototype.assign;
    Location.prototype.assign = function(...args) {
        navigationCount++;
        monitor.log('navigation', 'assign', {
            u: args[0] ? args[0].substring(0, 100) : '',
            n: navigationCount
        });
        return origAssign.apply(this, args);
    };
    
    const origReplace = Location.prototype.replace;
    Location.prototype.replace = function(...args) {
        navigationCount++;
        monitor.log('navigation', 'replace', {
            u: args[0] ? args[0].substring(0, 100) : '',
            n: navigationCount
        });
        return origReplace.apply(this, args);
    };
    
    
    const hrefDesc = Object.getOwnPropertyDescriptor(Location.prototype, 'href');
    if (hrefDesc && hrefDesc.set) {
        Object.defineProperty(location, 'href', {
            set: function(value) {
                navigationCount++;
                monitor.log('navigation', 'href_set', {
                    u: value.substring(0, 100),
                    n: navigationCount
                });
                return hrefDesc.set.call(this, value);
            }
        });
    }
    
    
    if (window.AudioContext || window.webkitAudioContext) {
        const OrigAudioContext = window.AudioContext || window.webkitAudioContext;
        const AudioContextWrapper = function(...args) {
            monitor.log('fingerprint', 'audio_context', {});
            return new OrigAudioContext(...args);
        };
        AudioContextWrapper.prototype = OrigAudioContext.prototype;
        window.AudioContext = AudioContextWrapper;
        if (window.webkitAudioContext) {
            window.webkitAudioContext = AudioContextWrapper;
        }
    }
    
    
    window.__getMalwareEvents = function() {
        const snapshot = [...monitor.events];
        monitor.events = []; // Clear after reading to prevent duplicate counting
        return {
            events: snapshot,
            duration: Date.now() - monitor.startTime,
            eventCount: snapshot.length
        };
    };
    
    console.log('[MALWARE MONITOR] Initialized - monitoring', monitor.events.length, 'event types');
})();
`;