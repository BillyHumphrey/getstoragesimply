#!/usr/bin/env node
// Quality checklist for one guide. Run AFTER `npm run build`.
//   node scripts/check-page.mjs <slug> [--no-network]
// <slug> is the URL slug (/guides/<slug>/); new guides are named src/guides/<slug>.md.
// Exit 0 = no errors (warnings may remain). Exit 1 = at least one error.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const slug = process.argv[2];
const offline = process.argv.includes("--no-network");
if (!slug) {
  console.error("usage: check-page.mjs <slug> [--no-network]");
  process.exit(1);
}

const errors = [];
const warns = [];
const err = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());
const MONTH = "(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)";
const DATE_RE = new RegExp(`${MONTH}\\.? \\d{1,2}, 20\\d\\d|20\\d\\d-\\d\\d-\\d\\d`, "i");

// Find the guide: src/guides/<slug>.md, or any guide whose permalink is /guides/<slug>/.
const guidesDir = path.join(root, "src/guides");
const mdFile =
  fs.existsSync(path.join(guidesDir, `${slug}.md`))
    ? `${slug}.md`
    : fs.readdirSync(guidesDir).find((f) => f.endsWith(".md") && matter(fs.readFileSync(path.join(guidesDir, f), "utf8")).data.permalink === `/guides/${slug}/`);
if (!mdFile) {
  console.error(`FAIL: no guide found for slug "${slug}" in src/guides`);
  process.exit(1);
}
const mdPath = path.join(guidesDir, mdFile);
const raw = fs.readFileSync(mdPath, "utf8");
const { data: fm, content: body } = matter(raw);

// 1. Front matter
for (const k of ["permalink", "title", "kicker", "dek", "description", "updated", "city", "state", "topic"]) {
  if (fm[k] === undefined || fm[k] === "") err(`front matter: missing "${k}"`);
}
const updated = fm.updated instanceof Date ? fm.updated.toISOString().slice(0, 10) : String(fm.updated || "");
if (!/^\d{4}-\d{2}-\d{2}$/.test(updated)) err(`front matter: updated must be YYYY-MM-DD, got "${updated}"`);
else if (updated > today) err(`front matter: updated ${updated} is in the future (today is ${today} ET)`);
else if (updated !== today) warn(`front matter: updated is ${updated}, today is ${today}. Is that the date the facts were checked?`);
if (fm.permalink !== `/guides/${slug}/`) err(`permalink must be /guides/${slug}/ (got ${fm.permalink})`);
if (fm.description && fm.description.length > 160) warn(`description is ${fm.description.length} chars. Search results cut it near 160. Aim for 110-160 and lead with the finding.`);
if (!fm.published) warn('front matter: add "published: YYYY-MM-DD" (first publish date, used for Article structured data; do not change it on later updates)');
if (fm.layout) warn(`front matter sets layout "${fm.layout}". Guides normally inherit layouts/guide.njk`);

// Uniqueness vs other guides
for (const f of fs.readdirSync(path.join(root, "src/guides")).filter((f) => f.endsWith(".md") && f !== mdFile)) {
  const other = matter(fs.readFileSync(path.join(root, "src/guides", f), "utf8")).data;
  if (other.permalink === fm.permalink) err(`permalink duplicates ${f}`);
  if (other.title === fm.title) err(`title duplicates ${f}`);
}

// 2. Built output
const builtPath = path.join(root, "_site", "guides", slug, "index.html");
if (!fs.existsSync(builtPath)) {
  err(`build output missing: ${path.relative(root, builtPath)} (did you run npm run build?)`);
  finish();
}
const html = fs.readFileSync(builtPath, "utf8");
const bodyStart = html.indexOf('<div class="prose"');
const asideStart = html.indexOf("<aside", bodyStart);
const prose = html.slice(bodyStart, asideStart > 0 ? asideStart : undefined).replace(/<!--[\s\S]*?-->/g, "");
const proseText = prose.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ");

// 3. Placeholders and unrendered template syntax
const PH = /\b(TODO|TBD|FIXME|XXX|lorem ipsum|coming soon|insert here|placeholder)\b|\[\s*(insert|add|link|source)[^\]]*\]|\?\?\?|\{\{|\{%|\bundefined\b|\bNaN\b/i;
for (const [label, text] of [["page body", proseText], ["front matter", JSON.stringify(fm)], ["markdown source", body.replace(/\{%[^%]*%\}/g, "")]]) {
  const m = PH.exec(text);
  if (m) err(`placeholder-like text in ${label}: "${m[0]}"`);
}
if (/\bhref="#"/.test(prose)) err('empty link href="#" in page body');

// 4. Required page parts
if (!/<h2[^>]*>\s*Sources\s*<\/h2>/i.test(prose)) err('no "## Sources" section');
else {
  const src = prose.slice(prose.search(/<h2[^>]*>\s*Sources\s*<\/h2>/i));
  const liCount = (src.match(/<li>/g) || []).length;
  const linked = (src.match(/<li>[\s\S]*?<\/li>/g) || []).filter((li) => /href="https?:/.test(li)).length;
  if (liCount < 3) err(`Sources list has only ${liCount} items (need at least 3 real sources)`);
  if (linked < liCount) err(`${liCount - linked} source item(s) have no link`);
  if (!DATE_RE.test(src)) err('Sources section never states a date ("Sources were checked on <Month D, YYYY>")');
}
if (!/class="byline"[\s\S]{0,200}?<time/.test(html)) err("checked-date byline missing (layouts/guide.njk should render \"Checked <date>\")");
if (/class="kicker"|class="dateline"|class="ledger-eyebrow"|class="wordmark-sub"/.test(html)) err("a small eyebrow/kicker label is back (removed Dec 8, 2026 declutter: no kickers, datelines or taglines)");
if (!/href="\/disclosure\/"/.test(html)) err("link to /disclosure/ missing (footer/nav link)");
if (/class="disc"|class="affiliate-box"/.test(html)) err("a per-page disclosure strip or box is back (removed Dec 8, 2026; disclosure lives only on /disclosure/)");
if (!/application\/ld\+json/.test(html)) err("structured data missing");
if (!/"@type":"BreadcrumbList"/.test(html)) err("BreadcrumbList structured data missing (src/guides/guides.11tydata.js)");
if (!/<meta property="og:image" content="https:\/\/[^"]+"/.test(html)) err("og:image missing (layouts/base.njk)");
{
  const t = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || "";
  if (t.length > 65) warn(`<title> is ${t.length} chars. Search results cut near 60.`);
}
if (!/<meta name="description" content="[^"]{40,}/.test(html)) err("meta description missing or too short");

// 5. Prices: every dollar amount in the body must sit in a block that carries a date.
const blocks = prose.split(/<\/(?:p|li|td|div|h\d)>/).map((b) => b.replace(/<[^>]+>/g, " ").trim()).filter(Boolean);
const priced = blocks.filter((b) => /\$\s?\d/.test(b));
for (const b of priced) {
  if (!DATE_RE.test(b)) err(`price without an as-of date in the same paragraph: "${b.slice(0, 140)}…" (add the date and source, or remove it)`);
}
// Dollar amounts in front matter facility cells: warn so the writer double-checks each one.
const fmStr = JSON.stringify(fm.facilities || []);
const fmPrices = fmStr.match(/[^."]{0,60}\$\s?\d[^."]{0,60}/g) || [];
for (const p of fmPrices) warn(`price in front matter (confirm it names its source and date): "…${p.trim()}…"`);
if (priced.length || fmPrices.length) {
  console.log(`info: ${priced.length} paragraph(s) and ${fmPrices.length} front-matter cell(s) mention dollar amounts. Verify each against its source.`);
}
// Claim words that need a source nearby
for (const b of blocks) {
  if (/\b(cheapest|best price|lowest price|always|never)\b/i.test(b) && !/href=|source/i.test(b)) {
    warn(`strong claim word without nearby link: "${b.slice(0, 120)}…"`);
  }
}

// 5b. Scannability (see PUBLISHING.md "Page style"). Warnings only.
{
  const article = html.slice(html.indexOf("<article"), html.indexOf("</article>"));
  const words = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ").split(/\s+/).filter(Boolean).length;
  const visible = words(article.replace(/<details[\s\S]*?<\/details>/g, " "));
  const total = words(article);
  console.log(`info: ${visible} visible words (collapsed sections excluded), ${total} including collapsed sections. Budget: about 600-900 visible.`);
  if (visible > 900) warn(`${visible} visible words is over the ~900 budget. Cut prose or move detail into <details>.`);
  if (visible < 350) warn(`${visible} visible words is very thin. Is the answer and quick take enough to be useful?`);
  if (!/class="answer-box"/.test(html)) warn("no answer box: add `answer:` and `quickTake:` to the front matter (answer first)");
  if (!/class="glance"/.test(html)) warn("no at-a-glance comparison: add `glance:` to the front matter, or note why it does not fit");
  if (!/<details/.test(article)) warn("no collapsible <details> sections: move long detail and sources into folds");
  const longParas = (prose.match(/<p>[\s\S]*?<\/p>/g) || []).filter((p) => words(p) > 70);
  if (longParas.length) warn(`${longParas.length} paragraph(s) over 70 words. Split them or turn them into bullets.`);

  // Voice: first person singular (“I”, “my”). Warn on leftover we/our in visible copy.
  // Ignore URLs and quoted phrases (company language or example wording).
  const voiceSrc = article.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/https?:\/\/[^\s"'<>]+/g, " ").replace(/href="[^"]*"/g, " ")
    .replace(/[“"][^”"]*[”"]/g, " ");
  const voiceText = voiceSrc.replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/g, " ");
  const voiceHits = [];
  for (const m of voiceText.matchAll(/\b(we|our|ours|us)\b/gi)) {
    if (m[0] === "US") continue; // highway and country codes, e.g. US-78
    // Billy’s homepage wording: “help our community make informed decisions…”
    if (m[0].toLowerCase() === "our" && /our community/i.test(voiceText.slice(Math.max(0, m.index - 4), m.index + 16))) continue;
    const snippet = voiceText.slice(Math.max(0, m.index - 48), m.index + m[0].length + 48).replace(/\s+/g, " ").trim();
    voiceHits.push(`“${m[0]}” in “${snippet}”`);
  }
  if (voiceHits.length) warn(`first-person voice: found we/our/us in visible copy (quotes from company pages are ignored). Use I/my, keep the owner anonymous: ${voiceHits.slice(0, 6).join("; ")}${voiceHits.length > 6 ? ` (+${voiceHits.length - 6} more)` : ""}`);
}

// 6. Discoverability
const sitemap = fs.readFileSync(path.join(root, "_site/sitemap.xml"), "utf8");
if (!sitemap.includes(`/guides/${slug}/`)) err("page is not in sitemap.xml");
const index = fs.readFileSync(path.join(root, "_site/guides/index.html"), "utf8");
if (!index.includes(`href="/guides/${slug}/"`)) err("page is not linked from the /guides/ index (the nav's Guides page)");
const home = fs.readFileSync(path.join(root, "_site/index.html"), "utf8");
if (!home.includes(`href="/guides/${slug}/"`)) warn("page is not among the latest guides on the homepage (fine if it is not one of the newest 3)");

// 7. Links
const links = [...new Set([...html.matchAll(/<a [^>]*href="([^"#][^"]*)"/g)].map((m) => m[1].replace(/&amp;/g, "&")))];
const internal = links.filter((h) => h.startsWith("/") && !h.startsWith("//"));
const external = links.filter((h) => /^https?:\/\//.test(h));
for (const h of internal) {
  const p = h.split(/[?#]/)[0];
  const target = path.join(root, "_site", p);
  const ok = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, "index.html")));
  if (!ok) err(`broken internal link: ${h}`);
}

async function checkExternal(url) {
  const headers = {
    "user-agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
    accept: "text/html,application/xhtml+xml,*/*;q=0.8",
  };
  for (const method of ["HEAD", "GET"]) {
    try {
      const res = await fetch(url, { method, headers, redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (res.status === 405 || res.status === 501) continue;
      if (method === "HEAD" && res.status >= 400) continue; // retry with GET
      return res.status;
    } catch (e) {
      if (method === "GET") return `network error (${e.cause?.code || e.name})`;
    }
  }
  return "no response";
}

if (!offline) {
  const queue = [...external];
  const results = [];
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      while (queue.length) {
        const u = queue.shift();
        results.push([u, await checkExternal(u)]);
      }
    })
  );
  for (const [u, status] of results.sort()) {
    if (typeof status === "number" && status < 400) continue;
    if ([401, 403, 429, 999].includes(status)) warn(`link blocks automated checks (HTTP ${status}). Open it in the browser if you can, and say on the page that it was blocked to crawlers: ${u}`);
    else err(`link does not resolve (${status}): ${u}`);
  }
  console.log(`info: checked ${external.length} external and ${internal.length} internal links`);
} else {
  warn(`external links NOT checked (--no-network): ${external.length} links`);
}

finish();

function finish() {
  for (const w of warns) console.log(`WARN  ${w}`);
  for (const e of errors) console.log(`ERROR ${e}`);
  console.log(errors.length ? `\nFAIL: ${errors.length} error(s), ${warns.length} warning(s)` : `\nPASS: 0 errors, ${warns.length} warning(s)`);
  process.exit(errors.length ? 1 : 0);
}
