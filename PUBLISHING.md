# Nightly publishing playbook

This file is the whole job. A scheduled run starts with no memory, so everything it needs is here and in the repo. Read it top to bottom before touching anything.

**The job:** publish one new, sourced guide per night to https://getstoragesimply.com, taken from `BACKLOG.md`. Repo: `BillyHumphrey/getstoragesimply`. Site: Eleventy, deployed to GitHub Pages by `.github/workflows/deploy-pages.yml` on every push to `main`. Billy Humphrey owns the site. Times are America/New_York.

**Anti-jobs (never do these):**
- Never invent a price, address, phone number, policy, or quote. If a fact cannot be sourced from a page you actually opened, leave it out or write "Unconfirmed".
- Never send email, post anywhere, apply to affiliate programs, or contact operators. Chat summaries to Billy are the only output.
- Never add an affiliate link or edit `src/_data/affiliates.json`. Affiliate links go live only when Billy says so.
- Never push to `main` except through `scripts/approve.sh`. Never merge your own draft while `approval_required` is `true`.
- Never edit `.github/workflows/`, `src/CNAME`, `publishing-config.json`, or the templates in `src/_includes/` unless a build failure forces a minimal fix. Report it if you do.
- Never make earnings claims anywhere on the site.

## Setup (only if the repo is not already on the box)

```bash
cd /workspace && [ -d storage-site ] || gh repo clone BillyHumphrey/getstoragesimply storage-site
cd /workspace/storage-site && git status --short   # must be clean; if not, stop and report
```

`gh` is signed in as BillyHumphrey. Dependencies install automatically (`npm ci`) the first time a script needs them.

## Files that matter

| File | Purpose |
| --- | --- |
| `BACKLOG.md` | Ordered ideas. Numbers are stable IDs. Statuses live in a trailing `_[status: ...]_` marker. Managed by `scripts/backlog.mjs`. |
| `publishing-config.json` | `approval_required` (true = drafts only) and `max_open_drafts`. |
| `src/guides/<slug>.md` | One guide per file. Reference page: `src/guides/lawrenceville-ga-climate-controlled.md`. |
| `src/_data/operators.json` | Company-wide policy notes with sources and `accessed` dates. Reuse and update. |
| `scripts/` | `open-drafts.sh`, `start-page.sh`, `publish-draft.sh`, `approve.sh`, `reject.sh`, `check-page.mjs`, `backlog.mjs`, `indexnow-ping.mjs`. |
| `src/<indexnow-key>.txt` | IndexNow key file, copied to the site root by `eleventy.config.js`. The key is in `publishing-config.json` under `indexnow.key`. Do not delete or rename it. |

The `/guides/` index, the homepage "Latest guides" block, and `sitemap.xml` are generated from the guide files. A new guide shows up in all three automatically. You do not edit them.

## One night, step by step

### 0. Look at what is already waiting

```bash
cd /workspace/storage-site
scripts/open-drafts.sh
```

If `open drafts` is at or above `max_open_drafts`, do not write a page. Send Billy one short message listing the waiting drafts (branch names and titles) and ask him to approve or reject them. End the run.

### 1. Pick the next idea

```bash
git fetch origin --prune && git checkout main && git merge --ff-only origin/main
node scripts/backlog.mjs next --json
```

This returns the first backlog item that has no status and is not already in review on a draft branch. If it says there are no items left, tell Billy once and end the run.

Choose a slug: lowercase words and dashes, no stray words, matching the URL. Examples: `rate-locks-intro-rates-lawrenceville-ga`, `climate-controlled-storage-snellville-ga`. Then:

```bash
scripts/start-page.sh <slug> <item-number>
```

That creates the branch `draft/<slug>` from the latest `main` and marks the item `in-progress`.

### 2. Research (with sources and as-of dates)

Use web search and open the actual pages. Work from primary sources: the operator's own location page, FAQ, lease or terms page, official government or NOAA data. Aggregators (SpareFoot, Yelp, Google results) are for finding names and addresses only, and never a source for a rate policy.

For a city page, build the facility list this way:
1. Find self-storage facilities in or near the city (search the operator sites' "locations in <city>" pages, plus a maps/places search for names and addresses). Aim for every facility you can verify, minimum 6. Larger chains first, then independents.
2. For each facility, open its own page and record: exact street address and ZIP, whether climate-controlled units are listed (yes, no, or unconfirmed), what its page or the company FAQ says about rate locks and notice of increases, and whether vehicle, boat, or RV storage is listed. Quote or closely paraphrase only what the page says.
3. Check `src/_data/operators.json`. If an operator's entry is under 30 days old (`accessed`), you may reuse it. If it is older, re-open its sources and update the entry and the `accessed` date. For a new operator, add an entry with `rateLock`, `rateIncrease`, `sources[]` (each with `title`, `url`, `accessed`).
4. Write down, per fact, the URL and the date you opened it (today, in America/New_York: `TZ=America/New_York date +%F`).

Rules for facts:
- No dollar amounts unless a page you opened shows the amount, and then it must be named with its source and the date in the same paragraph (for example: "Public Storage's page, opened December 3, 2026, listed a one-time $29 admin fee."). Advertised monthly rents move daily and are usually introductory. Default to no rent numbers, as the Lawrenceville guide does.
- If a page blocked you (HTTP 403, a captcha, a blank shell), try `curl -sL -A 'Mozilla/5.0'` once. If it still fails, do not guess. Either leave the fact out, or say plainly on the page that the page was blocked to my crawler and what you could and could not confirm, as the Lawrenceville guide does for Extra Space.
- Distance, climate, and weather facts come from official sources (NOAA NCEI normals, etc.), cited with the retrieval date.
- Never copy sentences from operator pages. Paraphrase, and keep any quote under 15 words, in quotation marks, with its link.

### 3. Write the page

Create `src/guides/<slug>.md`. Copy the structure of `src/guides/rate-locks-intro-rates-lawrenceville-ga.md`, the reference for the scannable style. (The older climate-controlled guide predates the style rule below. Do not copy its long prose.)

#### Page style (required: Billy asked for this on December 1, 2026)

Billy's rule: **show, don't tell.** Nobody reads a wall of text. Write like a good marketer: clear and easy to get to, never slick or pushy. Every guide must follow this:

1. **Answer first.** `answer:` in front matter is one sentence (about 25 words) that gives the finding, for example "Only U-Haul locks your rate (12 months). The others can raise it after about 30 days' notice." It renders in a dark box above the fold.
2. **Quick take.** `quickTake:` is 3 to 5 bullets, each one short and each backed by a fact lower on the page. HTML like `<strong>` is allowed.
3. **At-a-glance comparison.** `glance:` is a short table by operator (or by facility or option) with 3 to 4 columns that answer the reader's real question. Each cell has `tone` (`good`, `warn`, `bad`, `none`), a `mark` (✓ ✗ ↓ $ ? =), short `text`, and an optional short `note`. Always give a mark and words, never color alone. Put an as-of date in any cell that has a dollar amount. The partial turns into stacked cards on phones. Use `src:` to link each row to its source page.
4. **"What this means for you."** 3 to 5 one-line tips under the comparison.
5. **Next step, not a sales pitch.** A `<section class="next-step">` with a checklist (`<ul class="checklist">`) such as "Questions to ask before you sign". 5 to 8 items, each one line. Do not use `<aside>` for it (the checker reads only up to the first `<aside>`).
6. **Collapse the detail.** Put the facility table (`tableFold: true` in front matter), per-operator policy notes, "How I checked", and Sources inside `<details class="fold"><summary>…</summary><div class="fold-body">…</div></details>`. Write these blocks as raw HTML with no blank lines inside, so Markdown does not break them. Keep `## Sources` as a visible heading with the "Sources were checked on <Month D, YYYY>." line, then the numbered list inside a fold.
7. **Word budget: about 600 to 900 visible words**, not counting collapsed sections. Short sentences, plain words, bullets over paragraphs, no paragraph over about 60 words. `check-page.mjs` prints the count and warns above 900.
8. **Keep it honest.** Every fact stays sourced and dated. Keep "Unconfirmed", "Not found" and "Not published" labels, but keep them to a few words, with the longer explanation inside a fold. "None found" means you looked and did not see one.
9. **Show it, with a picker when the data allows.** Borrowed from the example niche sites (see `/workspace/storage-site-notes/example-sites-style.md`): they let the reader pick their situation and show the result as bars, each with its own source and date. Here that is `picker:` in front matter, rendered as "How many months will you rent?" with one bar per operator. Add a picker only when every bar value comes from a source you opened. Good fits: months of rent a published lock covers; months of a promo that applies; days of notice. Never use a picker for dollar amounts you did not source, never estimate a bar, and use `covered: 0` plus the note "No lock found" or "Not published" when the page says nothing. If a page has no honest numeric comparison, skip the picker. Never invent one to fill the slot.
10. **Headline = the topic and place, then the rate-lock finding.** Put rate locks or rent raises in the H1, after a colon. Use "who locks your rent" when the mix is the point or nobody locks it ("Climate-controlled storage in Suwanee, GA: who locks your rent"). Use "only U-Haul locks your rent" (or the operator the page actually found) when that is the finding. For a single-company explainer, state the raise or lock plainly ("Public Storage can raise your rent: 30 days’ notice, no cap"). Never promise a lock the page did not find. The `title` is the H1. If it is over 60 characters, set `seoTitle` to a shorter `<title>` (under 60 characters) that still carries the target keyword and the lock angle. The `dek` is one sentence. The `cardNote` is one line that states the finding, because the homepage card shows it.
11. **Every number carries its own source.** Link the operator name to its own page (`src`), and write the check date near the data. Never use a directory site as the source of a policy.
12. **Keep gaps visible.** "Not published" and "No lock found" rows stay in the list, dimmed. Do not hide them.
13. **Mobile first.** Check the mobile preview. No table should force sideways scrolling or tall wrapped rows. Use `glance` and the folded facility table, which stack into cards on small screens.
14. **Voice.** Write as a Gwinnett neighbor helping neighbors, not as a brand or a reviewer. Use first person singular (“I”, “my”) and second person (“you”). Keep it warm, local, and short: “I live in Gwinnett. I’m your neighbor. I checked so you don’t have to,” “if I were renting, I’d ask…,” and name Gwinnett and the city. Never slick. Never invent personal stories or claims like “I’ve rented here” or “I visited.” Never name the site’s owner, or mention a church, job, photo, or other personal detail. Keep the owner anonymous. The site author in schema stays the organization “Get Storage Simply.” Keep every sourced fact, number, date, and source untouched. Aim for the feel of a helpful local newsletter: short spoken sentences and a direct address to the reader. Do not copy wording from any other publication.

#### Company logos and external links

Every link to another site should be obvious: bold, underlined, in the accent color, with a small ↗ mark and a visible focus state. The `externalLinks` transform in `eleventy.config.js` adds the `is-ext` class and, when the site has a logo for that domain, a 20px company icon.

Logos live in `src/assets/logos/` and are mapped by domain in `src/_data/logos.json`. Lookups fall back from a subdomain (for example `help.publicstorage.com`) to the parent domain. Do not hotlink favicons.

When a nightly page introduces a new operator, add a row to `logos.json` and save an official favicon or apple-touch-icon as `src/assets/logos/<domain>.png` (or `.svg`). You may download a copy with `https://www.google.com/s2/favicons?domain=X&sz=64`, but the file must be stored in the repo and referenced locally. Set the `name` field to the company name; it becomes the image’s alt text. Nightly pages then pick the logo up automatically on any link to that domain (the at-a-glance card, the picker, the facility table, source lists, and the homepage ledger).


**Front matter** (all required unless marked optional):

```yaml
---
permalink: /guides/<slug>/          # must equal the file name slug
title: "Climate-controlled storage in Snellville, GA: only U-Haul locks your rent"
seoTitle: "Climate-controlled storage in Snellville: only U-Haul locks"  # required when title is over 60 characters; becomes the <title> tag
kicker: Snellville · Gwinnett County   # still required in front matter, but NOT shown on the page any more (kickers were removed Dec 8, 2026). Do not add a visible kicker.
dek: One or two sentences on what the reader will learn.
description: 110-160 characters. Lead with the finding and the target keyword, end with the check date. No operator list.
published: 2026-12-03               # first publish date; set once, never change on later updates (feeds Article schema)
updated: 2026-12-03                 # the date you checked the facts (America/New_York)
city: Snellville                    # required. The city the guide is about, spelled like the existing guides (Lawrenceville, Snellville, ...). The /guides/ page groups guides under a heading for each city and lists every city in its "Jump to your city" dropdown, built at build time. For a guide that covers the whole area, use exactly: Atlanta & Gwinnett (it goes in the "All of Atlanta & Gwinnett" group, listed last).
state: GA
topic: climate-controlled           # or rate-locks, boat-rv, vehicle, explainer ...
cardNote: Optional. One line for the homepage card.
tableCaption: Optional. Replaces the default table caption.
tableFold: true                     # collapse the facility table inside a <details> (recommended)
answer: "One-sentence finding."     # required by the page style rule
quickTake:                          # 3-5 short bullets (HTML allowed)
  - "<strong>Label:</strong> short fact."
glance:                             # at-a-glance comparison; see Page style
  caption: "Who is compared, from their own pages. Checked <Month D, YYYY>."
  rows:
    - name: Operator
      src: https://... (page that backs the row)
      lock:   { tone: good, mark: "✓", text: "12 months", note: "Base rent only" }
      notice: { tone: none, mark: "?", text: "Not published" }
      gap:    { tone: warn, mark: "↓", text: "~40% lower online", note: "Buford Dr" }
      fee:    { tone: good, mark: "✓", text: "None" }
  footnote: Optional one line.
  # columns: optional list of { key, label } to replace the default four (lock, notice, gap, fee).
picker:                             # optional, see Page style 9. Powers the bars on the page AND the homepage ledger card
  title: How many months will you rent?
  ledgerTitle: Months of your rent locked, by company   # heading of the homepage card
  unit: months
  options: [3, 6, 12, 18, 24]
  default: 12
  legend: "Bar = months a company publishes a lock for. Empty means I found no lock."
  checked: Dec 3, 2026
  rows:                             # one per operator, same order as glance
    - { name: U-Haul, src: "https://...", covered: 12, note: "Base rent only. Then 30 days' notice." }
    - { name: Public Storage, src: "https://...", covered: 0, note: "No lock. 30+ days' notice." }
homeStats:                          # optional, 2 items. Shown on the homepage as big numbers
  - { value: "12", unit: months, label: "One sentence on what the number means.", src: "https://...", srcName: "Short source name", date: "Dec 3, 2026" }
related:                            # optional, 1-2 cards rendered as "Keep reading" (use this instead of a "Related:" line)
  - { title: "Another guide title", url: "/guides/<slug>/", line: "One short line." }
facilities:                         # omit for explainers with no facility table
  - name: ...
    operator: public-storage        # key in src/_data/operators.json
    street: ...
    postal: "30078"                 # quoted string
    address: "full street address, City, GA 30078"
    phone: ...
    url: https://... (the facility's own page)
    climate:    { label: Yes | No | Unconfirmed, detail: what the page says }
    ratePolicy: { label: ..., detail: ... }
    vehicle:    { label: ..., detail: ... }
    noteLabel: Optional pill, for example "Page blocked to my crawler"
---
```

Do not set `layout`; the guide layout comes from `src/guides/guides.11tydata.js` (it adds the byline, the America/New_York note, the photo banner, and structured data).

**Body** (about 600 to 900 visible words, plain, specific, no hype). The layout renders the answer box and the glance table before the body. Then, in this order:
1. `## What this means for you`: a `<ul class="tips">` of 3 to 5 one-liners.
2. The "Questions to ask before you sign" `<section class="next-step">` with its checklist (see Page style).
3. `## The details` with one line saying the facts come from the operators' own pages, checked <Month D, YYYY>. Then `{% include "partials/facility-table.njk" %}` for city pages (it collapses when `tableFold: true`), then one `<details class="fold">` per operator with 2 to 5 short bullets and links, then a "How I checked" fold for blocked or unconfirmed sources (say "blocked to crawlers" here if a link returned 403).
4. `## Sources`: the line "Sources were checked on <Month D, YYYY>.", then a fold holding a numbered list, every item a link that says what it was used for. Do not write a "Related:" line. Use `related:` in front matter; the layout renders it as "Keep reading" cards after the page.

Explainers with no facility table can skip `facilities` and `tableFold` but still need `answer`, `quickTake`, a visual (a `glance` table, or a short checklist or step list) and folds for detail.

**Homepage:** it is built from the guide files. The newest guide that has a `picker` feeds the hero "ledger" card, and its `homeStats` feed the "Start with the numbers" block. Newest three guides show as cards using `cardNote`. You do not edit `src/index.njk`.

**Disclosure:** there is no disclosure strip, banner or box on individual pages (removed Dec 8, 2026 at Billy's request). The affiliate disclosure lives only on the `/disclosure/` page, which the header nav ("Disclosures") and the footer link to. Do not add a disclosure statement to a page. Do not hand-write affiliate language. Leave `affiliates.json` alone. If an operator's sources cannot be checked, say so on the page.

Use curly apostrophes and quotes and the em dash the way the reference page does. Keep dates as "December 3, 2026" in prose and `2026-12-03` in front matter.

### 4. Build, check, preview, push the draft

```bash
scripts/publish-draft.sh <slug>
```

This does, in order:
1. `npm run build` (must pass).
2. `node scripts/check-page.mjs <slug>`, which runs the quality checklist below. If it prints `FAIL`, fix the page and re-run this same command. Do not skip checks.
3. Screenshots to `previews/<slug>.png` and `previews/<slug>-mobile.png`.
4. Marks the backlog item `in-review`, commits on `draft/<slug>`, pushes the branch.
5. If `approval_required` is `true`: prints a "DRAFT READY (NOT PUBLISHED)" block and stops. If `false`: runs `scripts/approve.sh` for you.

### 5. Quality checklist (what `check-page.mjs` enforces, plus what you must read yourself)

Automated (an error blocks publishing):
- Front matter complete; `permalink` equals `/guides/<slug>/`; `updated` is a real date not in the future; title and permalink unique.
- Build passes; built page exists.
- No placeholder text (TODO, TBD, lorem, "coming soon", `{{`, `undefined`, empty `href="#"`).
- A `## Sources` section with at least 3 linked items and a stated check date.
- Every paragraph with a `$` amount also carries a date.
- Every internal link resolves in `_site`. Every external link returns 2xx/3xx (403/429 are warnings because many operators block crawlers).
- Page appears in `sitemap.xml` and on the `/guides/` index (the nav's Guides page).
- Byline timezone, disclosure link, structured data, and meta description present.

You check by reading (the script cannot):
- Every number, policy, and "yes/no" in the table and prose traces to a source on the Sources list, opened that night or dated in `operators.json`.
- Nothing is stated as fact that the source only implies. Unclear means "Unconfirmed".
- Warnings: read each one. A blocked link needs a plain note on the page. A front-matter price needs its source and date.
- Open `previews/<slug>-mobile.png`. Are the answer box, quick take and comparison cards readable? Any broken layout or sideways scrolling?
- The page follows the Page style rule: answer first, quick take, picker (if the data supports one), at-a-glance comparison, collapsed detail, about 600 to 900 visible words (the checker prints the count), no walls of text. If it warns, fix it before reporting.
- The tone matches the reference page: plain, careful, no sales language.

### 6. Report to Billy (chat, short)

With approval on, your final message must contain (keep it under about 120 words, show don't tell, same rule as the page):
- The page title and what the slug/URL will be.
- Three bullets: what it covers, the most useful finding, what could not be verified or was blocked.
- Counts: facilities listed, sources cited, warnings left.
- The preview path (`previews/<slug>.png`, mobile too) and branch name `draft/<slug>`.
- "Say 'approve <slug>' to publish, or tell me what to change."

Nights with nothing to do (drafts at the limit, backlog empty) get one short line, not a full report. A failure gets the cause in one or two sentences and what you tried.

## Approval mode

`publishing-config.json`:

```json
{ "approval_required": true, "max_open_drafts": 3, ... }
```

- **On (`true`, the first week):** the page lives only on `draft/<slug>`. Nothing deploys, because the deploy workflow only runs on `main`. Billy sees the summary and preview in chat.
- **Billy approves in chat** (anything like "approve <slug>", "publish it", "looks good"): run

  ```bash
  cd /workspace/storage-site && scripts/approve.sh <slug>
  ```

  It rebases the branch on current `main`, rebuilds, re-runs the checks, moves the backlog item to the Published section with today's date and URL, fast-forward merges into `main`, pushes, deletes the branch, waits for the GitHub Pages deploy, and confirms the live URL returns HTTP 200 and is in the live sitemap. Report the live URL back.
  After that it pings IndexNow with the new guide URL, the homepage and `/guides/` (see "IndexNow" below). A failed ping only prints a `WARNING:` line; the page is still published.
- **Billy asks for changes:** `git checkout draft/<slug>`, edit, run `scripts/publish-draft.sh <slug>` again (it commits and pushes the update), and send the new summary.
- **Billy rejects it:** `scripts/reject.sh <slug>` deletes the branch and the idea returns to the queue. Use `scripts/reject.sh <slug> --skip "reason"` to retire the idea instead.
- **Billy approves several drafts:** approve oldest first, one `approve.sh` call each.

### Turning approval off

Only when Billy says to (for example after the first week). Edit `publishing-config.json`, set `"approval_required": false`, commit, and push to `main`:

```bash
git checkout main && git pull --ff-only
sed -i 's/"approval_required": true/"approval_required": false/' publishing-config.json
git commit -am "Publishing: approval no longer required" && git push origin main
```

After that, `scripts/publish-draft.sh <slug>` runs the checks and then `approve.sh` itself, so passing pages go live the same night. A failed check still blocks publishing and the run should report why. To turn approval back on, set it to `true` the same way.

## SEO rules for every guide (added December 5, 2026)

The site already ships the technical SEO (canonical, Open Graph and Twitter share card, Organization/WebSite/Article/BreadcrumbList JSON-LD, sitemap, robots, 404). Do not edit the templates. What you control per page:

1. **Target keyword.** Each backlog item below carries one. Put it in the slug, the H1 (`title`), the `answer:` sentence, and the `description`. If you set `seoTitle`, keep the keyword there too. Say it once each, naturally. Never stuff it.
2. **`<title>` tag:** under 60 characters, keyword plus the lock angle, no brand (the layout adds " — Get Storage Simply" only when the H1 plus the brand still fits in 60). The visible H1 may be longer than 60 characters; in that case set `seoTitle`. `check-page.mjs` warns if the `<title>` tag is above 65.
3. **Description:** 110-160 characters, written for a person scanning search results. State the finding ("Only 3 of 8 Lilburn storage facilities list climate-controlled units online"), then "Checked <Mon D, YYYY>." Never invent a number to make it punchy.
4. **`published:`** set once to today's date. `updated:` is the check date.
5. **Internal links:** `related:` must list 3 guides: the closest nearby-city guide, the topic hub (once it exists), and one explainer. Add the new guide to the `related:` of the two nearest existing guides in the same commit. Link text is the guide's plain title.
6. **Headings:** one H1, then H2s only; H3 only inside an H2. Keep the existing section structure.
7. **FAQPage markup only if the page has a real, visible FAQ.** Most guides do not. Do not add hidden FAQ text just for markup.
8. **Facts first, dated, sourced.** That is also the ranking edge: the big directories (StorageCafe, UnitSight, operator pages) publish averages and sales copy, not dated per-company rate-lock and notice policy.
9. **Do not** add schema types the page cannot back up (no Review, no AggregateRating, no Offer or price markup).

### Keyword plan: pick order

`BACKLOG.md` is ordered by this plan. Take the first item without a status, as step 1 says. The keyword phrases come from Google autocomplete (suggestqueries.google.com) on December 5, 2026. Autocomplete shows that people type a phrase. It does not give search volume, and none is claimed here. Competitors seen in web search that day: operator city pages for city queries; StorageCafe, UnitSight, StorageUnitCosts and Public Storage's own blog for "how much is a storage unit in Atlanta"; Avvo, StoragePUG and bill-tracker pages for Georgia rent-increase law; operator pages for rate-lock queries. None of them compares companies' rate-lock and notice policies side by side for Gwinnett. That gap is the site's lane.

Order of attack: (1) rate-lock and rent-increase explainers (the moat), (2) the Georgia law page, (3) the Gwinnett hub page, (4) the next city pages, (5) cheap-storage and move-in-special angles. **Changed December 10, 2026:** Billy dropped the Georgia law page and asked for new city guides next, starting with Buford. Follow the order in `BACKLOG.md`.

### Off-page steps (Billy or a signed-in session; the nightly job never does these)

| Step | Why | Who |
| --- | --- | --- |
| Google Search Console: add `getstoragesimply.com` as a Domain property, submit `https://getstoragesimply.com/sitemap.xml`, request indexing for the homepage and the 6 guides | Without it Google may take weeks to find the site, and there is no impressions/clicks data | Billy's Google sign-in |
| Bing Webmaster Tools: import from Search Console, submit the sitemap | Bing results also feed Yahoo and DuckDuckGo | Billy |
| Privacy-friendly analytics (GoatCounter or Cloudflare Web Analytics), then update `/privacy/` | Right now there is no visitor data at all | Billy signs up; then the site adds the snippet |
| Local mentions: Gwinnett Chamber resources page, local subreddits for Gwinnett towns, Nextdoor neighborhood posts, Facebook community groups. Post as a helpful neighbor with one specific, sourced finding, never as a link drop | Real local links and referral visits | Billy approves each post |
| Backlink outreach: local moving blogs, relocation guides, HOA and church newsletters, journalists covering rent increases. Offer the dated rate-lock table as a source | Links from relevant local sites | Drafts only; Billy approves each email |

## IndexNow (added December 7, 2026)

IndexNow lets the site tell Bing (and through Bing, DuckDuckGo and Yahoo) about new or changed pages. It needs no account and no sign-in, so it works without Google Search Console.

- **Key:** `publishing-config.json` → `indexnow.key`. The same key is a plain-text file at the site root: `src/<key>.txt`, served at `https://getstoragesimply.com/<key>.txt`. The key is public by design.
- **Automatic:** `scripts/approve.sh <slug>` pings IndexNow after the page is confirmed live, with the new guide URL, the homepage and `/guides/`. If the ping fails, it prints `WARNING: IndexNow ping did not succeed.` and the publish still counts as done. Do not re-run `approve.sh` because of that warning.
- **Manual full submit** (all URLs in the live sitemap): `node scripts/indexnow-ping.mjs`. For specific URLs: `node scripts/indexnow-ping.mjs /guides/<slug>/`. HTTP 200 or 202 means accepted.
- **First full submit:** December 7, 2026, 14 sitemap URLs, HTTP 202 (accepted).
- IndexNow does not reach Google. Google discovery still depends on Search Console or natural crawling.

## If something goes wrong

- **Build fails:** read the Eleventy error. Most are front-matter YAML (unquoted colon, unquoted ZIP) or an unclosed `<div>`. Fix and re-run.
- **Rebase conflict in approve.sh:** it aborts and says so. On the draft branch, run `git rebase origin/main`, resolve (usually `BACKLOG.md`), `git rebase --continue`, then `scripts/publish-draft.sh <slug>` and `scripts/approve.sh <slug>`.
- **Deploy run fails after merge:** `gh run view <id> --log-failed`. If the cause is the page, fix forward with a small commit through a new draft. Tell Billy right away.
- **Pages certificate or domain trouble:** not part of this job. Report it. (History: GitHub's HTTPS certificate once stuck until the custom domain was removed and re-added in Settings → Pages.)
- **A source URL died or moved:** replace it with the current official page, and update `accessed`. If none exists, remove the claim.
- **gh not signed in:** stop and report. Do not look for tokens elsewhere.

## Look and photos (brand refresh, Dec 2026)

- Palette: navy `#1f3a52`, cream `#faf6ee`, brass `#b8893a` (text uses `#7a5513`), clay `#a2411f` for outside links, charcoal `#232628`. Font: Source Sans 3 for everything, headings bold (no serif fonts; Billy asked on Dec 8, 2026). Self-hosted.
- Every guide shows a banner photo. It is picked from `src/_data/photos.json` by the guide's `topic`, or set one by hand with `photo: <key>` in front matter. Do not add new photos without recording the source in `CREDITS.md` and `photos.json`.
- Outside links keep their bold clay style and company logo. Do not change that.

## Guides page: city groups (Dec 2026)

- `/guides/` groups guides by the front-matter `city`. Each city has a heading ("Duluth, GA") with an anchor id, and the "Jump to your city" dropdown at the top lists every group, cities A to Z and then "All of Atlanta & Gwinnett".
- Both are generated from the guide files (`guideCityGroups` in `eleventy.config.js`). Never hand-edit the list. A new guide with a new `city` adds its own heading and dropdown entry.
- Every new guide must have `city`. `check-page.mjs` fails a guide without it.

## Declutter (Dec 8, 2026): less small writing, white background

Billy: "Let's lose the cream and any non essential small writing that is indicative of AI. Most vibe coded sites have lots of text. Most non vibe coded sites save text for articles and essentials."

- Background is white (`#ffffff`); section bands and subtle separation use a very light neutral gray (`#f5f6f7`) or thin hairlines. No cream.
- Do not add small uppercase eyebrow/kicker labels, datelines, taglines, "Facts checked" tags in the header, decorative section headings with blurbs, or "sourced / dated / honest" trust trios. The layouts no longer render `kicker`.
- Header is logo + nav. Footer is the logo, a few links (including Affiliate disclosure and Photo credits) and the copyright line.
- Keep the essentials: the article text, Billy's homepage intro, and the per-fact sources and checked dates inside articles. Sources and checked dates stay, but keep them short and quiet (small, muted), for example "Checked Dec 7, 2026".
- `check-page.mjs` fails a page if a kicker/dateline/eyebrow label is rendered, and still requires the checked-date byline, the Sources section and its dates.

## One font (Dec 8, 2026)

All titles, headings, the logo wordmark, big stat numbers and card titles use Source Sans 3 in bold, the same font as the body text. Do not bring back a serif font (Fraunces, Georgia and similar) anywhere, including images.
