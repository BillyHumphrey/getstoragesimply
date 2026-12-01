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
| `scripts/` | `open-drafts.sh`, `start-page.sh`, `publish-draft.sh`, `approve.sh`, `reject.sh`, `check-page.mjs`, `backlog.mjs`. |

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
- If a page blocked you (HTTP 403, a captcha, a blank shell), try `curl -sL -A 'Mozilla/5.0'` once. If it still fails, do not guess. Either leave the fact out, or say plainly on the page that the page was blocked to our crawler and what you could and could not confirm, as the Lawrenceville guide does for Extra Space.
- Distance, climate, and weather facts come from official sources (NOAA NCEI normals, etc.), cited with the retrieval date.
- Never copy sentences from operator pages. Paraphrase, and keep any quote under 15 words, in quotation marks, with its link.

### 3. Write the page

Create `src/guides/<slug>.md`. Match the Lawrenceville guide (`src/guides/lawrenceville-ga-climate-controlled.md`). Open it and copy its structure.

**Front matter** (all required unless marked optional):

```yaml
---
permalink: /guides/<slug>/          # must equal the file name slug
title: Climate-controlled storage in Snellville, GA
kicker: Snellville · Gwinnett County
dek: One or two sentences on what the reader will learn.
description: One sentence of 150-300 characters, naming the operators covered. Updated December 3, 2026.
updated: 2026-12-03                 # the date you checked the facts (America/New_York)
city: Snellville
state: GA
topic: climate-controlled           # or rate-locks, boat-rv, vehicle, explainer ...
cardNote: Optional. One line for the homepage card.
tableCaption: Optional. Replaces the default table caption.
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
    noteLabel: Optional pill, for example "Page blocked to our crawler"
---
```

Do not set `layout`; the guide layout comes from `src/guides/guides.11tydata.js` (it adds the byline, the America/New_York note, the affiliate disclosure box, and structured data).

**Body** (about 1,000 to 2,000 words, plain, specific, no hype):
1. Opening paragraphs: what question the page answers. Then: "This page is a first record, checked on <Month D, YYYY> (America/New_York). It is not a complete inventory ... and it is not a price list."
2. `{% include "partials/facility-table.njk" %}` for city pages.
3. A `<div class="callout">` for any blocked or unconfirmed source, with a blank line after the opening tag and before the closing tag (as in the reference page).
4. A section that answers the topic (for climate pages: when it matters, with NOAA figures cited; for rate-lock pages: what each lease or FAQ says).
5. "Questions to ask before you sign" (numbered, specific to the topic).
6. "Operator policies, in brief" (one bold-led paragraph per operator that appears).
7. `## Sources`: a numbered list, every item a link, each stating what it was used for, ending the intro line with "Sources were checked on <Month D, YYYY>." Then the closing line "If a manager tells you something different from a policy page linked here, believe the lease in front of you, and we will update the record when we can verify the change."
8. Link to related published guides with absolute-from-root paths (for example `/guides/climate-controlled-storage-lawrenceville-ga/`).

**Disclosure:** the guide layout renders the affiliate/disclosure box automatically. Do not hand-write affiliate language. Leave `affiliates.json` alone. If an operator's sources cannot be checked, say so on the page.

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
- Open `previews/<slug>-mobile.png`. Is the table readable? Any broken layout?
- The tone matches the reference page: plain, careful, no sales language.

### 6. Report to Billy (chat, short)

With approval on, your final message must contain:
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

## If something goes wrong

- **Build fails:** read the Eleventy error. Most are front-matter YAML (unquoted colon, unquoted ZIP) or an unclosed `<div>`. Fix and re-run.
- **Rebase conflict in approve.sh:** it aborts and says so. On the draft branch, run `git rebase origin/main`, resolve (usually `BACKLOG.md`), `git rebase --continue`, then `scripts/publish-draft.sh <slug>` and `scripts/approve.sh <slug>`.
- **Deploy run fails after merge:** `gh run view <id> --log-failed`. If the cause is the page, fix forward with a small commit through a new draft. Tell Billy right away.
- **Pages certificate or domain trouble:** not part of this job. Report it. (History: GitHub's HTTPS certificate once stuck until the custom domain was removed and re-added in Settings → Pages.)
- **A source URL died or moved:** replace it with the current official page, and update `accessed`. If none exists, remove the claim.
- **gh not signed in:** stop and report. Do not look for tokens elsewhere.
