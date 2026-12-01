#!/usr/bin/env node
// node scripts/page-info.mjs <slug> [field]   -> JSON (or one field) from the guide's front matter
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [slug, field] = process.argv.slice(2);
const file = path.join(root, "src/guides", `${slug}.md`);
if (!fs.existsSync(file)) {
  console.error(`No src/guides/${slug}.md`);
  process.exit(1);
}
const { data } = matter(fs.readFileSync(file, "utf8"));
const info = { file: `src/guides/${slug}.md`, title: data.title, permalink: data.permalink, updated: data.updated instanceof Date ? data.updated.toISOString().slice(0, 10) : data.updated };
console.log(field ? info[field] : JSON.stringify(info, null, 2));
