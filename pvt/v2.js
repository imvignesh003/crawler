import puppeteer from "puppeteer";
import fs from "fs";
import path from "path";

const TARGET_URL = "https://www.wikipedia.org/";


(async () => {
  const browser = await puppeteer.launch({
    headless: false,
    slowMo: 1,
    args: [
      "--enable-tracing",
      "--trace-startup"
    ]
  });

  console.log('version: ', await browser.version());

  const context = await browser.createBrowserContext();

  const page = await context.newPage();

  try {
    await page.goto(TARGET_URL, {
      waitUntil: "networkidle2",
      timeout: 30000
    });
  } catch (err) {
    console.error("[NAV ERROR]", err.message);
  }
  

  await context.close();
  await browser.close();
})();