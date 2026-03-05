import puppeteer from "puppeteer";
import fs from "fs/promises";

async function scrapeWikipedia(topic) {
  const browser = await puppeteer.launch({
    headless: false,
    slowMo:250
  });

  const page = await browser.newPage();

  await page.goto("https://www.wikipedia.org/", {
    waitUntil: "networkidle2"
  });

  await page.waitForSelector("#searchInput", { visible: true });
  await page.type("#searchInput", topic, { delay: 50 });

  await Promise.all([
    page.keyboard.press("Enter"),
    page.waitForNavigation({ waitUntil: "networkidle2" })
  ]);

  const isSearchPage = await page.$(".mw-search-result-heading a");

  if (isSearchPage) {
    await Promise.all([
      page.click(".mw-search-result-heading a"),
      page.waitForNavigation({ waitUntil: "networkidle2" })
    ]);
  }

  await page.waitForSelector("#firstHeading", { timeout: 100000 });

  page.on("console", msg => {
    console.log("[BROWSER]", msg.type(), msg.text());
  });


  const data = await page.evaluate(`(() => {
    const getText = el => el?.innerText?.trim() || null;

    const title = getText(document.querySelector("#firstHeading"));
    console.log(title);

    const intro = [];
    document.querySelectorAll(".mw-parser-output > p").forEach(p => {
      if (p.innerText.trim()) intro.push(p.innerText.trim());
    });

    const headers = Array.from(
      document.querySelectorAll("h2, h3, h4, h5, h6")
    ).map(h => ({
      level: h.tagName,
      text: h.innerText.replace("[edit]", "").trim()
    }));

    const toc = Array.from(document.querySelectorAll("#toc li")).map(li => ({
      section: li.innerText.trim()
    }));

    const images = Array.from(
      document.querySelectorAll(".mw-parser-output img")
    ).map(img => ({
      src: img.src,
      alt: img.alt || null,
      caption: img.closest("figure")?.innerText || null
    }));

    const lastModified = getText(
      document.querySelector("#footer-info-lastmod")
    );

    return {
      title,
      intro,
      headers,
      toc,
      images,
      metadata: {
        url: window.location.href,
        lastModified
      }
    };
})()`);

  await browser.close();
  return data;
}

const topic = process.argv.slice(2).join(" ");
if (!topic) {
  console.error("Usage: node index.js <topic>");
  process.exit(1);
}

scrapeWikipedia(topic)
  .then(async data => {
    const safeName = topic
      .trim()
      .replace(/\s+/g, "_")
      .replace(/[^\w\-]/g, "");

    const fileName = `scrape/${safeName}.json`;

    await fs.writeFile(
      fileName,
      JSON.stringify(data, null, 2),
      "utf-8"
    );

    console.log(`Saved → ${fileName}`);
  })
  .catch(err => {
    console.error("Scraping failed:", err);
  });
