// Screenshot a list of pages at desktop (1440) and mobile (390) widths.
//   node scripts/audit-shots.mjs <baseUrl> <outDir>
// baseUrl: https://getstoragesimply.com (live) or http://127.0.0.1:4173 (serve _site yourself)
import fs from "node:fs";
import path from "node:path";
import puppeteer from "puppeteer-core";
const [base, out] = process.argv.slice(2);
const pages = {
  home: "/", guides: "/guides/",
  "rate-locks-lawrenceville": "/guides/rate-locks-intro-rates-lawrenceville-ga/",
  "climate-lawrenceville": "/guides/climate-controlled-storage-lawrenceville-ga/",
  "climate-snellville": "/guides/climate-controlled-storage-snellville-ga/",
  "climate-lilburn": "/guides/climate-controlled-storage-lilburn-ga/",
  "climate-duluth": "/guides/climate-controlled-storage-duluth-ga/",
  about: "/about/", contact: "/contact/", disclosure: "/disclosure/", privacy: "/privacy/", "404": "/this-page-does-not-exist/",
};
const chrome = ["/usr/bin/google-chrome-stable","/usr/bin/google-chrome","/usr/bin/chromium","/usr/bin/chromium-browser"].find((p) => fs.existsSync(p));
fs.mkdirSync(out, { recursive: true });
const browser = await puppeteer.launch({ executablePath: chrome, headless: "new", args: ["--no-sandbox","--disable-dev-shm-usage"] });
try {
  const page = await browser.newPage();
  for (const [name, p] of Object.entries(pages)) {
    for (const mobile of [false, true]) {
      await page.setViewport(mobile ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true } : { width: 1440, height: 900, deviceScaleFactor: 1 });
      const res = await page.goto(base + p, { waitUntil: "networkidle0", timeout: 30000 });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const file = path.join(out, `${name}${mobile ? "-mobile" : ""}.png`);
      await page.screenshot({ path: file, fullPage: true });
      console.log(`${res.status()} ${name}${mobile ? " mobile" : " desktop"} overflowPx=${overflow}`);
    }
  }
} finally { await browser.close(); }
