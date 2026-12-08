#!/usr/bin/env node
// Ping IndexNow (Bing, and through it DuckDuckGo and Yahoo) about changed URLs.
//   node scripts/indexnow-ping.mjs                 -> every URL in the live sitemap.xml
//   node scripts/indexnow-ping.mjs <url> [url...]  -> just those URLs (paths like /guides/ are made absolute)
// Config: publishing-config.json "indexnow": { "key", "endpoint" }. Key file must be live at <site_url>/<key>.txt.
// Exit 0 when IndexNow accepts (HTTP 200 or 202) or when no key is configured; exit 1 on any failure.
// Callers in approve.sh must treat a failure as a warning only.
import { readFileSync } from "node:fs";

const cfg = JSON.parse(readFileSync(new URL("../publishing-config.json", import.meta.url), "utf8"));
const siteUrl = (cfg.site_url || "https://getstoragesimply.com").replace(/\/$/, "");
const key = cfg.indexnow && cfg.indexnow.key;
const endpoint = (cfg.indexnow && cfg.indexnow.endpoint) || "https://api.indexnow.org/indexnow";

if (!key) {
  console.log("IndexNow: no indexnow.key in publishing-config.json; skipping.");
  process.exit(0);
}

const host = new URL(siteUrl).host;
const keyLocation = `${siteUrl}/${key}.txt`;

async function sitemapUrls() {
  const res = await fetch(`${siteUrl}/sitemap.xml`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`sitemap.xml returned HTTP ${res.status}`);
  const xml = await res.text();
  return [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
}

try {
  let urls = process.argv.slice(2);
  if (urls.length === 0) urls = await sitemapUrls();
  urls = [...new Set(urls.map((u) => new URL(u, `${siteUrl}/`).href))].filter((u) => new URL(u).host === host);
  if (urls.length === 0) throw new Error("no URLs to submit");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({ host, key, keyLocation, urlList: urls }),
    signal: AbortSignal.timeout(20000),
  });
  const body = (await res.text()).trim();
  if (res.status === 200 || res.status === 202) {
    console.log(`IndexNow: accepted ${urls.length} URL(s) (HTTP ${res.status}).`);
    process.exit(0);
  }
  console.error(`IndexNow: not accepted (HTTP ${res.status})${body ? ": " + body.slice(0, 300) : ""}`);
  process.exit(1);
} catch (err) {
  console.error(`IndexNow: ping failed: ${err && err.message ? err.message : err}`);
  process.exit(1);
}
