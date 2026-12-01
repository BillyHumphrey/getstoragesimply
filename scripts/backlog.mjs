#!/usr/bin/env node
// Backlog helper. BACKLOG.md item numbers are stable IDs: never renumber.
//
//   node scripts/backlog.mjs next [--json]
//   node scripts/backlog.mjs mark <N> <in-progress|in-review|skipped> [--slug <slug>] [--note "text"]
//   node scripts/backlog.mjs publish <N | --slug <slug>> --url <https://...> [--date YYYY-MM-DD]
//   node scripts/backlog.mjs item --slug <slug>        (prints the item number marked with draft/<slug>)
//   node scripts/backlog.mjs list
//
// A status is stored as a trailing marker on the item line:
//   N. **Title.** Description. _[status: in-review · draft/slug · 2026-12-02]_
// "next" skips any item that has a status on this branch, and any item that is
// in-review on an origin/draft/* branch (so two nights never write the same page).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const file = path.join(root, "BACKLOG.md");
const MARK = /\s*_\[status: ([^\]]*)\]_\s*$/;
const ITEM = /^(\d+)\. \*\*(.+?)\*\*(.*)$/;

const today = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York" }).format(new Date());

function parse(text) {
  return text.split("\n").map((line, i) => {
    const m = ITEM.exec(line);
    if (!m) return { i, line };
    const st = MARK.exec(line);
    return {
      i,
      line,
      n: Number(m[1]),
      title: m[2],
      rest: m[3].replace(MARK, "").trim(),
      status: st ? st[1].split("·").map((s) => s.trim()) : null,
    };
  });
}

function git(...args) {
  try {
    return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return "";
  }
}

function reviewedElsewhere() {
  const taken = new Map();
  const refs = git("for-each-ref", "--format=%(refname:short)", "refs/remotes/origin/draft/", "refs/heads/draft/")
    .split("\n").filter(Boolean);
  for (const ref of refs) {
    const text = git("show", `${ref}:BACKLOG.md`);
    for (const it of parse(text)) {
      if (it.status && it.n) taken.set(it.n, ref);
    }
  }
  return taken;
}

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (name) => {
  const k = args.indexOf(`--${name}`);
  return k >= 0 ? args[k + 1] : undefined;
};
const text = fs.readFileSync(file, "utf8");
const items = parse(text);

if (cmd === "list") {
  for (const it of items.filter((x) => x.n)) {
    console.log(`${String(it.n).padStart(2)}  ${it.status ? `[${it.status.join(" · ")}] ` : ""}${it.title}`);
  }
} else if (cmd === "next") {
  const taken = reviewedElsewhere();
  const pick = items.find((x) => x.n && !x.status && !taken.has(x.n));
  if (!pick) {
    console.error("No unpublished backlog items left.");
    process.exit(2);
  }
  if (args.includes("--json")) {
    console.log(JSON.stringify({ n: pick.n, title: pick.title, description: pick.rest }, null, 2));
  } else {
    console.log(`${pick.n}\t${pick.title}\t${pick.rest}`);
  }
} else if (cmd === "mark") {
  const n = Number(args[1]);
  const status = args[2];
  if (!["in-progress", "in-review", "skipped"].includes(status)) {
    console.error("status must be in-progress, in-review, or skipped");
    process.exit(1);
  }
  const it = items.find((x) => x.n === n);
  if (!it) {
    console.error(`No item ${n}`);
    process.exit(1);
  }
  const parts = [status];
  if (opt("slug")) parts.push(`draft/${opt("slug")}`);
  parts.push(today());
  if (opt("note")) parts.push(opt("note"));
  const lines = text.split("\n");
  lines[it.i] = `${it.line.replace(MARK, "")} _[status: ${parts.join(" · ")}]_`;
  fs.writeFileSync(file, lines.join("\n"));
  console.log(`Marked item ${n}: ${parts.join(" · ")}`);
} else if (cmd === "item") {
  const it = items.find((x) => x.n && x.status && x.status.includes(`draft/${opt("slug")}`));
  if (!it) {
    console.error(`No backlog item is marked draft/${opt("slug")}`);
    process.exit(1);
  }
  console.log(it.n);
} else if (cmd === "publish") {
  const bySlug = args[1] === "--slug";
  const found = bySlug ? items.find((x) => x.n && x.status && x.status.includes(`draft/${opt("slug")}`)) : null;
  const n = bySlug ? found?.n : Number(args[1]);
  const url = opt("url");
  if (!url) {
    console.error("--url is required");
    process.exit(1);
  }
  const it = items.find((x) => x.n === n);
  if (!it) {
    console.error(`No item ${n} (already published?)`);
    process.exit(1);
  }
  const lines = text.split("\n");
  lines.splice(it.i, 1);
  let out = lines.join("\n").replace(/\n+$/, "\n");
  const entry = `- ${opt("date") || today()} — [${it.title.replace(/\.$/, "")}](${url}) (backlog #${n})`;
  if (!/^## Published\s*$/m.test(out)) out += "\n## Published\n\n";
  out = out.replace(/\s*$/, "\n") + entry + "\n";
  fs.writeFileSync(file, out);
  console.log(`Moved item ${n} to Published: ${entry}`);
} else {
  console.error("usage: backlog.mjs next|mark|publish|list");
  process.exit(1);
}
