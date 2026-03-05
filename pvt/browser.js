import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

const TARGET_URL = "https://www.wikipedia.org/";

const scanId = `scan-${Date.now()}`;

const OUT_DIR = "./intercept";
fs.mkdirSync(OUT_DIR, { recursive: true });

const REQUESTS_FILE = path.join(OUT_DIR, "requests.json");
const RESPONSES_FILE = path.join(OUT_DIR, "responses.json");
const CONSOLE_FILE = path.join(OUT_DIR, "console.json");
const RESP_FILE = path.join(OUT_DIR, "res.json");

let requestCounter = 0;
const requestIdMap = new WeakMap();

const requests = [];
const responses = [];
const consoleLogs = [];
const js = [];

let killed = false;

async function killContext(context) {
  if (killed) return;
  killed = true;
  await context.close();
}


(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    sloMo:250,
    args: [
      "--disable-dev-shm-usage"
    ]
  });

  const context = await browser.createBrowserContext();
  killed = false;

  const page = await context.newPage();

  await page.setRequestInterception(true);

  page.on("request", req => {
    const requestId = ++requestCounter;

    requestIdMap.set(req, requestId);

    const record = {
      scanId,
      requestId,
      timestamp: new Date().toISOString(),
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType(),
      headers: req.headers(),
      postData: req.postData() || null
    };

    console.log(
      `[REQUEST] #${requestId} ${req.method()} ${req.resourceType()} ${req.url()}`
    );

    requests.push(record);
    req.continue();
  });


  page.on("response", async res => {
    const req = res.request();
    const requestId = requestIdMap.get(req) || null;

    let size = null;
    try {
      const buffer = await res.buffer();
      if(req.resourceType() === 'script'){
        js.push(buffer.toString("utf-8"));
      }
      size = buffer.length;
    } catch (_) {}

    const record = {
      scanId,
      requestId,
      timestamp: new Date().toISOString(),
      url: res.url(),
      status: res.status(),
      statusText: res.statusText(),
      resourceType: req.resourceType(),
      headers: res.headers(),
      size
    };

    console.log(
      `[RESPONSE] #${requestId} ${res.status()} ${req.resourceType()} ${res.url()} (${size} bytes)`
    );

    responses.push(record);

    if(!killed){
        killed = true;
        await context.close();
    }
    
  });

  page.on("console", msg => {
    const record = {
      scanId,
      timestamp: new Date().toISOString(),
      type: msg.type(),
      text: msg.text(),
      url: page.url(),
      args: msg.args().length
    };

    console.log(`[CONSOLE:${msg.type()}]`, msg.text());
    consoleLogs.push(record);
  });

  page.on("pageerror", err => {
    const record = {
      scanId,
      timestamp: new Date().toISOString(),
      type: "pageerror",
      message: err.message,
      stack: err.stack || null,
      url: page.url()
    };

    console.error("[PAGE ERROR]", err.message);
    consoleLogs.push(record);
  });

  

  try {
    await page.goto(TARGET_URL, {
      waitUntil: "domcontentloaded",
      timeout: 10000
    });
  } catch (err) {
    console.error("[NAV ERROR]", err.message);
  }

  fs.writeFileSync(REQUESTS_FILE, JSON.stringify(requests, null, 2));
  fs.writeFileSync(RESPONSES_FILE, JSON.stringify(responses, null, 2));
  fs.writeFileSync(CONSOLE_FILE, JSON.stringify(consoleLogs, null, 2));
  fs.writeFileSync(RESP_FILE, JSON.stringify(js, null, 2));
  console.log("✔ Scan complete");
  console.log(`✔ Requests  → ${REQUESTS_FILE}`);
  console.log(`✔ Responses → ${RESPONSES_FILE}`);
  console.log(`✔ Console   → ${CONSOLE_FILE}`);

  if(!killed)
    await context.close();
  await browser.close();
})();


