import { DateTime } from "luxon";
import { readFileSync } from "node:fs";

const TZ = "America/New_York";

export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  // Browsers still ask for /favicon.ico at the site root.
  eleventyConfig.addPassthroughCopy({ "src/assets/img/favicon.ico": "favicon.ico" });
  // IndexNow key file: must be served at the site root as plain text (see PUBLISHING.md).
  eleventyConfig.addPassthroughCopy({ "src/396b077f3a17e26c0f714f9f57084dd4.txt": "396b077f3a17e26c0f714f9f57084dd4.txt" });

  // Guides grouped by city for the /guides/ page ("Jump to your city" dropdown + one section per city).
  // Built from each guide's front-matter `city`, so a new guide with a new city adds a group by itself.
  // Region-wide guides (city "Atlanta & Gwinnett") form the group "All of Atlanta & Gwinnett", listed last.
  const REGION_CITY = "Atlanta & Gwinnett";
  const slugifyCity = (s) => String(s).toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  eleventyConfig.addCollection("guideCityGroups", (api) => {
    const groups = new Map();
    for (const guide of api.getFilteredByGlob("src/guides/*.{md,njk}")) {
      const city = String(guide.data.city || "").trim();
      const region = !city || city === REGION_CITY;
      const key = region ? REGION_CITY : city;
      if (!groups.has(key)) {
        groups.set(key, {
          city: key,
          region,
          label: region ? "All of Atlanta & Gwinnett" : `${key}, ${guide.data.state || "GA"}`,
          id: region ? "all-of-atlanta-and-gwinnett" : slugifyCity(key),
          guides: [],
        });
      }
      groups.get(key).guides.push(guide);
    }
    const when = (g) => new Date(g.data.updated || g.data.date || g.date).getTime();
    const out = [...groups.values()];
    for (const g of out) g.guides.sort((a, b) => when(b) - when(a));
    out.sort((a, b) => (a.region - b.region) || a.city.localeCompare(b.city, "en"));
    return out;
  });

  eleventyConfig.addCollection("guides", (api) =>
    api
      .getFilteredByGlob("src/guides/*.{md,njk}")
      .sort((a, b) => {
        const da = a.data.updated || a.data.date || a.date;
        const db = b.data.updated || b.data.date || b.date;
        return new Date(db) - new Date(da);
      })
  );

  // Photos: sources and crops are described in src/_data/photos.json (see CREDITS.md).
  const photoData = JSON.parse(readFileSync("src/_data/photos.json", "utf8"));
  const PHOTO_WIDTHS = { hero: [640, 1000], wide: [560, 900, 1400], card: [480, 720] };
  const PHOTO_ASPECT = { hero: [5, 4], wide: [16, 7], card: [3, 2] };

  // {% photo "packing", "hero", "(min-width: 900px) 520px, 100vw", true %}
  // Last argument true = above the fold (loads right away); otherwise lazy.
  eleventyConfig.addShortcode("photo", (key, variant, sizes, eager) => {
    const p = photoData.photos[key];
    if (!p || !PHOTO_WIDTHS[variant]) {
      throw new Error(`photo shortcode: unknown photo "${key}" / variant "${variant}"`);
    }
    const widths = PHOTO_WIDTHS[variant];
    const largest = widths[widths.length - 1];
    const [aw, ah] = PHOTO_ASPECT[variant];
    const height = Math.round((largest * ah) / aw);
    const srcset = widths.map((w) => `/assets/photos/${key}-${variant}-${w}.webp ${w}w`).join(", ");
    const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
    return `<img src="/assets/photos/${key}-${variant}-${largest}.webp" srcset="${srcset}" sizes="${sizes || "100vw"}" width="${largest}" height="${height}" alt="${p.alt.replace(/"/g, "&quot;")}" ${load} decoding="async">`;
  });

  // Which photo a guide gets: its own front-matter `photo`, else one from its topic's pool.
  // The pick is stable per slug, so a guide keeps its photo and neighbours look different.
  eleventyConfig.addFilter("photoKey", (topic, slug) => {
    const pool = photoData.topics[topic] || photoData.topics.default;
    let h = 0;
    for (const ch of String(slug || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return pool[h % pool.length];
  });

  // YAML date-only values arrive as midnight UTC. Keep the calendar date.
  const asCalendarDate = (value) => {
    if (!value) return null;
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return DateTime.fromISO(value, { zone: TZ });
    }
    const date = value instanceof Date ? value : new Date(value);
    const utc = DateTime.fromJSDate(date, { zone: "utc" });
    if (utc.isValid && utc.hour === 0 && utc.minute === 0 && utc.second === 0) {
      return DateTime.fromObject(
        { year: utc.year, month: utc.month, day: utc.day },
        { zone: TZ }
      );
    }
    return DateTime.fromJSDate(date, { zone: TZ });
  };

  eleventyConfig.addFilter("dateISO", (value) => {
    const dt = asCalendarDate(value);
    return dt && dt.isValid ? dt.toISODate() : "";
  });

  eleventyConfig.addFilter("dateLong", (value) => {
    const dt = asCalendarDate(value);
    return dt && dt.isValid ? dt.toFormat("LLLL d, yyyy") : "";
  });

  eleventyConfig.addFilter("dateShort", (value) => {
    const dt = asCalendarDate(value);
    return dt && dt.isValid ? dt.toFormat("LLL d, yyyy") : "";
  });

  eleventyConfig.addFilter("year", (value) => {
    const d = value instanceof Date ? value : value ? new Date(value) : new Date();
    return DateTime.fromJSDate(d, { zone: TZ }).toFormat("yyyy");
  });

  eleventyConfig.addFilter("absoluteUrl", (path, base) => {
    if (!path) return base;
    try {
      return new URL(path, base).href;
    } catch {
      return `${base}${path}`;
    }
  });

  // Percent (0-100, integer) of `total` covered by `covered`. Used by the stay picker bars.
  eleventyConfig.addFilter("sharePct", (covered, total) => {
    const c = Number(covered) || 0;
    const t = Number(total) || 0;
    if (t <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((Math.min(c, t) / t) * 100)));
  });

  eleventyConfig.addFilter("minOf", (a, b) => Math.min(Number(a) || 0, Number(b) || 0));

  // First guide (newest first) whose front matter has a `picker`. Powers the homepage ledger card.
  eleventyConfig.addFilter("firstWithPicker", (guides) =>
    (guides || []).find((g) => g.data && g.data.picker) || null
  );

  eleventyConfig.addFilter("head", (arr, n) => (Array.isArray(arr) ? arr.slice(0, n) : arr));

  eleventyConfig.addFilter("stringify", (value) => JSON.stringify(value));

  eleventyConfig.addFilter("operator", (key, operators) => {
    if (!key || !operators) return null;
    return operators[key] || null;
  });

  eleventyConfig.addShortcode("yearNow", () =>
    DateTime.now().setZone(TZ).toFormat("yyyy")
  );


  // Mark links to other sites and attach a company logo when the site has one
  // for that domain (see src/_data/logos.json). Nightly pages pick this up
  // automatically; do not hotlink favicons.
  const logos = JSON.parse(
    readFileSync(new URL("./src/_data/logos.json", import.meta.url), "utf8")
  );
  const SITE_HOSTS = new Set(["getstoragesimply.com", "www.getstoragesimply.com"]);

  const escapeAttr = (value) =>
    String(value)
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");

  const logoForHost = (host) => {
    if (!host) return null;
    const bare = host.replace(/^www\./, "");
    if (logos[bare]) return logos[bare];
    const parts = bare.split(".");
    while (parts.length > 2) {
      parts.shift();
      const parent = parts.join(".");
      if (logos[parent]) return logos[parent];
    }
    return null;
  };

  const enhanceExternalAnchors = (html) =>
    html.replace(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi, (full, attrs, inner) => {
      const hrefM = attrs.match(/\bhref\s*=\s*(["'])(.*?)\1/i);
      if (!hrefM) return full;
      const href = hrefM[2];
      if (!/^https?:\/\//i.test(href)) return full;
      let host = "";
      try {
        host = new URL(href).hostname;
      } catch {
        return full;
      }
      const bare = host.replace(/^www\./, "");
      if (SITE_HOSTS.has(bare) || SITE_HOSTS.has(host)) return full;

      let nextAttrs = attrs;
      if (/\bclass\s*=/.test(nextAttrs)) {
        nextAttrs = nextAttrs.replace(/\bclass\s*=\s*(["'])/i, "class=$1is-ext ");
      } else {
        nextAttrs += ' class="is-ext"';
      }
      if (!/\brel\s*=/.test(nextAttrs)) {
        nextAttrs += ' rel="noopener noreferrer"';
      }

      let nextInner = inner;
      if (!/class=["'][^"']*ext-logo/.test(inner)) {
        const logo = logoForHost(host);
        if (logo) {
          nextInner =
            `<img class="ext-logo" src="/assets/logos/${logo.file}" alt="${escapeAttr(logo.name)}" width="20" height="20">` +
            inner;
        }
      }
      return `<a${nextAttrs}>${nextInner}</a>`;
    });

  eleventyConfig.addTransform("externalLinks", (content, outputPath) => {
    if (!outputPath || !outputPath.endsWith(".html") || typeof content !== "string") {
      return content;
    }
    return content
      .split(/(<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>)/i)
      .map((part, i) => (i % 2 === 1 ? part : enhanceExternalAnchors(part)))
      .join("");
  });

  eleventyConfig.setServerPassthroughCopyBehavior("copy");

  return {
    dir: {
      input: "src",
      output: "_site",
      includes: "_includes",
      data: "_data",
    },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    templateFormats: ["md", "njk", "html"],
  };
}
