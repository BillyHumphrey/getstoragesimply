---
permalink: /guides/uhaul-storage-1-year-price-lock-explained/
title: "U-Haul storage price lock: 12 months, base rent only"
kicker: Explainer · Atlanta & Gwinnett
dek: What U-Haul’s 1-Year Price Lock covers, what it leaves out, and how it stacks up against the month-to-month notice policies at Public Storage, CubeSmart and Extra Space.
description: "The U-Haul storage price lock holds base rent for 12 months, then 30 days’ notice before a raise. Insurance and late fees aren’t locked. Checked Dec 7, 2026."
published: 2026-12-07
updated: 2026-12-07
city: Atlanta & Gwinnett
state: GA
topic: rate-locks
cardNote: U-Haul locks base rent for 12 months. Add-ons and late fees aren’t covered.
schemaAbout: U-Haul 1-Year Price Lock on self-storage base rent, compared with other chains’ rent-increase notice policies
answer: "The U-Haul storage price lock keeps your base rent the same for 12 months from move-in. It covers base rent only. After that, a raise comes with 30 days’ notice."
quickTake:
  - "<strong>Base rent only:</strong> SafeStor insurance and late fees aren’t part of the lock."
  - "<strong>Who gets it:</strong> new rentals and extra units, at U-Haul owned-and-managed stores. U-Box containers are excluded."
  - "<strong>No prepay needed:</strong> you still pay month to month, and the lock still holds."
  - "<strong>Free month counts:</strong> with a qualifying one-way rental, month 1 is free and months 2–12 are locked."
  - "<strong>The others:</strong> Public Storage, CubeSmart and Extra Space publish no lock. Two of them promise 30 days’ notice."
picker:
  title: How many months will you rent?
  ledgerTitle: Months of your rent locked, by company
  unit: months
  options: [3, 6, 12, 18, 24]
  default: 12
  legend: "Bar = months of your stay that a company publishes a rate lock for. Empty means I found no lock, so the rent can change."
  checked: Dec 7, 2026
  rows:
    - { name: U-Haul, src: "https://www.uhaul.com/Storage/1-Year-Price-Lock/", covered: 12, note: "Base rent only. Then 30 days’ notice." }
    - { name: Public Storage, src: "https://help.publicstorage.com/rent-a-unit/rental-faqs/zzzz-Understanding_Pricing_and_Rent_Increases", covered: 0, note: "No lock. 30+ days’ notice." }
    - { name: CubeSmart, src: "https://www.cubesmart.com/about-us/frequently-asked-questions/", covered: 0, note: "No lock. 30 days’ notice." }
    - { name: Extra Space, src: "https://www.extraspace.com/self-storage/faq/is-my-price-guaranteed-for-as-long-as-i-rent/", covered: 0, note: "No lock. Notice not published." }
homeStats:
  - { value: "12", unit: months, label: "How long U-Haul says your base rent stays the same, counted from your contract start date. Add-ons are not locked.", src: "https://www.uhaul.com/Storage/1-Year-Price-Lock/", srcName: "U-Haul 1-Year Price Lock", date: "Dec 7, 2026" }
  - { value: "30", unit: days, label: "Notice U-Haul says comes by email and letter before a raise after year one. Public Storage and CubeSmart also promise 30 days.", src: "https://www.uhaul.com/Storage/1-Year-Price-Lock/", srcName: "U-Haul 1-Year Price Lock", date: "Dec 7, 2026" }
related:
  - { title: "Rate locks in Lawrenceville, GA: only U‑Haul locks your rent", url: "/guides/rate-locks-intro-rates-lawrenceville-ga/", line: "Who locks your rent in Lawrenceville, and who can raise it." }
  - { title: "Public Storage can raise your rent: 30 days’ notice, no cap", url: "/guides/public-storage-rent-increases-explained/", line: "The 30-day notice, no published cap, and what to ask." }
  - { title: "Extra Space storage rent increase: no lock, raises often in summer", url: "/guides/extra-space-rent-increases-explained/", line: "No rate lock, summer raises, and what prepaying does." }
  - { title: "Climate-controlled storage in Snellville, GA: only U‑Haul locks your rent", url: "/guides/climate-controlled-storage-snellville-ga/", line: "Two Snellville U-Haul stores, and who else is nearby." }
glance:
  caption: "U-Haul’s lock next to three big chains with Gwinnett stores, from each company’s own pages. Checked Dec 7, 2026."
  columns:
    - { key: lock, label: "Rate lock" }
    - { key: notice, label: "Notice before a raise" }
    - { key: fee, label: "Admin fee" }
  rows:
    - name: U-Haul
      src: https://www.uhaul.com/Storage/1-Year-Price-Lock/
      lock: { tone: good, mark: "✓", text: "12 months", note: "Base rent only" }
      notice: { tone: good, mark: "✓", text: "30 days", note: "After year one, email and letter" }
      fee: { tone: good, mark: "✓", text: "None", note: "No deposit either" }
    - name: Public Storage
      src: https://help.publicstorage.com/rent-a-unit/rental-faqs/zzzz-Understanding_Pricing_and_Rent_Increases
      lock: { tone: bad, mark: "✗", text: "None found" }
      notice: { tone: good, mark: "✓", text: "30+ days", note: "Email or mail" }
      fee: { tone: warn, mark: "$", text: "$29 one-time", note: "Buford Dr, as of Dec 7, 2026" }
    - name: CubeSmart
      src: https://www.cubesmart.com/about-us/frequently-asked-questions/
      lock: { tone: bad, mark: "✗", text: "None found", note: "Prices can change daily" }
      notice: { tone: good, mark: "✓", text: "30 days", note: "Mail or certified email" }
      fee: { tone: warn, mark: "$", text: "Yes", note: "Amount not checked" }
    - name: Extra Space
      src: https://www.extraspace.com/self-storage/faq/is-my-price-guaranteed-for-as-long-as-i-rent/
      lock: { tone: bad, mark: "✗", text: "None", note: "Prepay up to 6 months" }
      notice: { tone: none, mark: "?", text: "Not published" }
      fee: { tone: warn, mark: "$", text: "May apply", note: "Per its FAQ" }
  footnote: "Not a price list. I compare how pricing works, not rents. “None found” means I looked and didn’t see one."
---

## How the U-Haul price lock works

<p>I live in Gwinnett. I read U-Haul’s own fine print so you don’t have to. Here’s the lock, start to finish.</p>

<ol>
<li><strong>You rent a new unit.</strong> New customers qualify. So do current customers adding another unit, and each new unit gets its own lock.</li>
<li><strong>The clock starts.</strong> Month 1 is your contract start date. If a one-way truck or trailer rental earns you a free month, months 2–12 are the locked ones.</li>
<li><strong>Your base rent holds.</strong> Pay month to month or ahead. U-Haul’s FAQ says the monthly price holds either way.</li>
<li><strong>Some costs can still move.</strong> SafeStor insurance and late fees sit outside the lock.</li>
<li><strong>Month 13 arrives.</strong> Your rent may go up. U-Haul says you’ll get 30 days’ notice by email and letter first. I found no cap on the size of that raise.</li>
</ol>

## What this means for you

<p>If I were renting a U-Haul unit in Atlanta or Gwinnett, this is what I’d keep in mind.</p>

<ul class="tips">
<li><strong>Budget the rent, not the total.</strong> Only base rent is locked. Price insurance separately.</li>
<li><strong>Put month 13 on your calendar.</strong> That’s the first month your rent can change.</li>
<li><strong>Pay on time.</strong> Late fees vary by location and aren’t covered.</li>
<li><strong>Check that it’s a U-Haul-run store.</strong> The lock is stated for owned-and-managed locations.</li>
<li><strong>Comparing chains?</strong> Of the four above, only U-Haul publishes a lock. The others can raise rent with notice.</li>
</ul>

<section class="next-step" aria-labelledby="questions-heading">
<h2 id="questions-heading">Questions to ask before you sign</h2>
<p class="next-step-sub">If I were renting, I’d take this list to the counter. Get the answers in writing if your budget depends on them.</p>
<ul class="checklist">
<li><strong>Is this store owned and managed by U-Haul?</strong> The lock is stated for those stores.</li>
<li><strong>Does my agreement show the price lock?</strong> Ask where it appears.</li>
<li><strong>What date does my lock end?</strong> It runs from the contract start date.</li>
<li><strong>Does a free month apply?</strong> If so, confirm months 2–12 are locked.</li>
<li><strong>If I transfer units, does a new lock start?</strong> I couldn’t find this in writing.</li>
<li><strong>What is the late fee here?</strong> It varies by location.</li>
<li><strong>Will my own insurance work?</strong> Bring proof if you skip SafeStor.</li>
</ul>
</section>

## The details

Open any section. Every fact below comes from the operators’ own pages, checked December 7, 2026.

<details class="fold">
<summary>What the lock covers</summary>
<div class="fold-body">
<ul>
<li>Your monthly rental rate stays the same for 12 months from the contract start date (<a href="https://www.uhaul.com/Storage/1-Year-Price-Lock/" rel="noopener noreferrer">1-Year Price Lock</a>).</li>
<li>U-Haul’s own article says it “applies to base rent only” (<a href="https://www.uhaul.com/Tips/u-haul-storage-unit-prices-lock-in-your-rate-for-1-year-36854/" rel="noopener noreferrer">U-Haul Tips, March 2, 2026</a>).</li>
<li>It still holds if you pay month to month instead of prepaying a year (<a href="https://www.uhaul.com/FrequentlyAskedQuestions/Self-Storage/" rel="noopener noreferrer">Self-Storage FAQ</a>).</li>
<li>All U-Haul self-storage unit types at owned-and-managed facilities include it (same FAQ).</li>
<li>Rentals stay month to month. There’s no long-term contract.</li>
</ul>
</div>
</details>

<details class="fold">
<summary>What the lock leaves out</summary>
<div class="fold-body">
<ul>
<li><strong>Add-ons:</strong> optional extras such as SafeStor tenant insurance aren’t locked (<a href="https://www.uhaul.com/Storage/1-Year-Price-Lock/" rel="noopener noreferrer">fine print</a>).</li>
<li><strong>Late fees:</strong> not locked. The FAQ says they vary by location and region.</li>
<li><strong>U-Box containers:</strong> excluded from the program (<a href="https://www.uhaul.com/FrequentlyAskedQuestions/Self-Storage/" rel="noopener noreferrer">FAQ</a>).</li>
<li><strong>Units you already rent:</strong> the fine print names only new rentals and additional units. Unconfirmed for older rentals.</li>
<li><strong>Affiliate dealers:</strong> the FAQ ties the lock to owned-and-managed locations. Unconfirmed at independent U-Haul storage affiliates.</li>
<li><strong>After 12 months:</strong> rent may rise, with 30 days’ notice by email and letter. I found no published cap.</li>
</ul>
</div>
</details>

<details class="fold">
<summary>Fees, insurance and locks at U-Haul</summary>
<div class="fold-body">
<ul>
<li>Owned-and-managed locations charge no deposit or admin fee. Your first month’s rent is due at signing (<a href="https://www.uhaul.com/FrequentlyAskedQuestions/Self-Storage/" rel="noopener noreferrer">FAQ</a>).</li>
<li>U-Haul says its online price matches the in-store price (<a href="https://www.uhaul.com/Storage/1-Year-Price-Lock/" rel="noopener noreferrer">price-lock page</a>).</li>
<li>SafeStor is optional, but the FAQ says proof of insurance is required. Homeowners or renters coverage can count.</li>
<li>Units need a round discus-style lock. You don’t have to buy it from U-Haul. The <a href="https://www.uhaul.com/Articles/About/Overcharged-for-Storage-U-Haul-1-Year-Price-Lock-Delivers-Certainty-36937/" rel="noopener noreferrer">March 2, 2026 announcement</a> says app and uhaul.com rentals get one free.</li>
<li>U-Haul does not pro-rate rent (FAQ).</li>
</ul>
</div>
</details>

<details class="fold">
<summary>When it started, and a Gwinnett example</summary>
<div class="fold-body">
<ul>
<li>U-Haul announced the lock on March 2, 2026, at more than 2,100 U-Haul-owned and -operated facilities in the U.S. and Canada (<a href="https://www.uhaul.com/Articles/About/Overcharged-for-Storage-U-Haul-1-Year-Price-Lock-Delivers-Certainty-36937/" rel="noopener noreferrer">announcement</a>).</li>
<li>The <a href="https://www.uhaul.com/Locations/Self-Storage-near-Lawrenceville-GA-30044/863026/" rel="noopener noreferrer">Pleasant Hill Rd store in Lawrenceville</a> listed the 1-Year Price Lock, no deposit or admin fee, and a free-month offer with a one-way truck or trailer reservation (Dec 7, 2026).</li>
<li>The announcement and price-lock page also criticize rivals’ pricing. Those are U-Haul’s claims. I didn’t test them.</li>
</ul>
</div>
</details>

<details class="fold">
<summary>How the other chains handle raises</summary>
<div class="fold-body">
<ul>
<li><strong>Public Storage:</strong> month to month. Rates may change, with at least 30 days’ notice by email or mail (<a href="https://help.publicstorage.com/rent-a-unit/rental-faqs/zzzz-Understanding_Pricing_and_Rent_Increases" rel="noopener noreferrer">pricing FAQ</a>). Its <a href="https://www.publicstorage.com/self-storage-ga-lawrenceville/289.html" rel="noopener noreferrer">495 Buford Dr page</a> listed a one-time $29 admin fee on new rentals on December 7, 2026.</li>
<li><strong>CubeSmart:</strong> prices can change daily. A reservation guarantees the web price. Rate changes come with 30 days’ notice by mail or certified email, and a one-time admin fee applies (<a href="https://www.cubesmart.com/about-us/frequently-asked-questions/" rel="noopener noreferrer">FAQ</a>).</li>
<li><strong>Extra Space:</strong> the original rate isn’t guaranteed for the life of the rental. Prepaying up to 6 months is offered to lock it, but the FAQ adds rates can still rise. Summer is often when they do. No notice period found (<a href="https://www.extraspace.com/self-storage/faq/is-my-price-guaranteed-for-as-long-as-i-rent/" rel="noopener noreferrer">FAQ</a>).</li>
<li>More on Public Storage: <a href="/guides/public-storage-rent-increases-explained/">Public Storage can raise your rent: 30 days’ notice, no cap</a>.</li>
</ul>
</div>
</details>

<details class="fold">
<summary>How I checked</summary>
<div class="fold-body">
<ul>
<li>Pages read on December 7, 2026 (America/New_York). U-Haul, Public Storage and CubeSmart loaded normally.</li>
<li>The Extra Space FAQ was blocked to a standard web fetch (HTTP 403) and loaded through a plain command-line request.</li>
<li>I report policies, not rents. Unit prices move.</li>
<li>If a manager tells you something different, believe the agreement in front of you. I’ll update this page when I can verify the change.</li>
</ul>
</div>
</details>

## Sources

<p class="sources-note">Sources were checked on December 7, 2026.</p>

<details class="fold">
<summary>All 9 sources</summary>
<div class="fold-body">
<ol>
<li>U-Haul, <a href="https://www.uhaul.com/Storage/1-Year-Price-Lock/" rel="noopener noreferrer">1-Year Price Lock</a> (12-month lock from contract start, add-on and late-fee exclusions, new and additional units, free-month timing, 30 days’ notice by email and letter, same price online and in store). Dec 7, 2026.</li>
<li>U-Haul, <a href="https://www.uhaul.com/Articles/About/Overcharged-for-Storage-U-Haul-1-Year-Price-Lock-Delivers-Certainty-36937/" rel="noopener noreferrer">Overcharged for Storage? U-Haul 1-Year Price Lock Delivers Certainty</a> (March 2, 2026 announcement, 2,100+ owned-and-operated facilities, each new unit locked, free discus lock online). Dec 7, 2026.</li>
<li>U-Haul, <a href="https://www.uhaul.com/Tips/u-haul-storage-unit-prices-lock-in-your-rate-for-1-year-36854/" rel="noopener noreferrer">U-Haul Storage Unit Prices: Lock in Your Rate for 1 Year</a> (base rent only, starts at move-in). Dec 7, 2026.</li>
<li>U-Haul, <a href="https://www.uhaul.com/FrequentlyAskedQuestions/Self-Storage/" rel="noopener noreferrer">Self-Storage FAQs</a> (owned-and-managed locations, U-Box excluded, month-to-month lock, no deposit or admin fee, late fees, insurance proof, discus lock, no pro-rating). Dec 7, 2026.</li>
<li>U-Haul, <a href="https://www.uhaul.com/Locations/Self-Storage-near-Lawrenceville-GA-30044/863026/" rel="noopener noreferrer">Moving &amp; Storage at Pleasant Hill Rd, Lawrenceville</a> (lock, no deposit or admin fee, free-month offer listed). Dec 7, 2026.</li>
<li>Public Storage, <a href="https://help.publicstorage.com/rent-a-unit/rental-faqs/zzzz-Understanding_Pricing_and_Rent_Increases" rel="noopener noreferrer">Understanding Pricing and Rent Increases</a> (month to month, 30+ days’ notice by email or mail). Dec 7, 2026.</li>
<li>Public Storage, <a href="https://www.publicstorage.com/self-storage-ga-lawrenceville/289.html" rel="noopener noreferrer">495 Buford Dr, Lawrenceville</a> (one-time $29 admin fee on new rentals). Dec 7, 2026.</li>
<li>CubeSmart, <a href="https://www.cubesmart.com/about-us/frequently-asked-questions/" rel="noopener noreferrer">Self Storage FAQs</a> (daily price changes, reservation price guarantee, 30 days’ notice, admin fee). Dec 7, 2026.</li>
<li>Extra Space Storage, <a href="https://www.extraspace.com/self-storage/faq/is-my-price-guaranteed-for-as-long-as-i-rent/" rel="noopener noreferrer">Is My Price Guaranteed for As Long As I Rent?</a> (no lifetime guarantee, 6-month prepay, seasonal increases). Blocked to a standard web fetch; read by command-line request. Dec 7, 2026.</li>
</ol>
</div>
</details>
