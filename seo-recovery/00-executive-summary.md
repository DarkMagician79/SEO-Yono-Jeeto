# YONO JEETO: organic visibility collapse, executive summary
Investigation date: 2026-12-01 · Data: GSC and GA4 APIs (live pull), URL Inspection of 77 URLs, live-site crawl, source code and git history, Google Search Status Dashboard.

## What happened
Google impressions went from **36 a day (Nov 13–20) to 0.5 a day (Nov 21–30), down 98.6%**. Clicks went from 31 to 0. The drop happened **in a single day, Nov 21**, across every page type, device and country. GA4 shows the same drop in organic sessions (16–18 a day → about 0), so it is real and not a tracking fault.

## Why: two likely causes, not separable from the data
- **Certain:** the site is still fully indexed. All 77 URLs are "Submitted and indexed", Googlebot fetches every page successfully, the canonicals are correct and Google crawls daily. There is no manual action or security issue, and no technical fault. Google simply stopped showing the site.
- **Likely cause A: the Nov 19 update** (two days before the drop). It added undisclosed referral links (`?code=`) to real-money-gaming domains on all 58 app pages and the homepage, without `rel="sponsored"` (which Google's link-spam policy requires), with no disclosure, and with "(authorized source)" and "verified" labels that contradicted the page text. **The only evidence for this is timing.**
- **Likely cause B: new-site trial rankings withdrawn.** The domain was 8 days old at the peak (registered 2026-11-13). New sites often get brief test rankings that are later pulled back. At 36 impressions a day across 66 pages (about 0.5 per page per day), that alone could look like this drop.
- **Confidence: medium.** Probably both played a part. Google doesn't confirm automatic assessments.

**November 2026 core update** (Nov 10–24): **possible minor factor, not the cause.** Core updates shift rankings gradually, and its peak volatility (Nov 13–14) came while this site was growing.

**Ruled out:** robots/noindex, canonical errors, Cloudflare/firewall blocking, server errors, GSC reporting bugs, GA4 failure, duplicate content (max page similarity 0.43), domain history, manual action.

**What this means:** the fixes below are required by Google's policies and were worth doing anyway, but **they may not restore traffic on their own.** If cause B dominates, recovery depends on time and on useful original content (e.g. rummy and teen patti rules guides).

## What was fixed (in code, built and tested locally; **not yet deployed**)
1. All 174 referral links now carry `rel="sponsored nofollow"`.
2. A visible "referral link, not independently verified" note now appears on every app page, the homepage and the footer, plus a new `/referral-disclosure/` page.
3. The false "authorized source" / "verified" labels are removed, and the FAQ (and its schema) and the Disclaimer are corrected.
4. Outdated legality text is updated to reflect India's Online Gaming Act 2025, with an 18+ notice. *The wording is based on researched sources, not a direct reading of the Act. Have it checked before relying on it.*
5. A build guard now fails the build if a referral link ever ships without `sponsored`.
6. The Nginx snippet now includes a www→apex redirect, for you to apply in aaPanel.

## Numbers
- **Pages audited:** 85 for content, 71 crawled (+33 variants), 77 inspected in GSC.
- **Issues found:** 13 technical (0 critical, 2 medium, 7 low, 4 info) and 5 major content/policy issues.
- **Resolved in code:** the 4 content/policy issues above, plus 1 technical (unqualified referral links).
- **Open:**
  - the 9 cross-brand buttons (kept by your decision)
  - server-side Nginx items
  - P2 content work

## What you need to do
1. **Deploy:** commit and push, then run the usual aaPanel deploy one-liner. Purge the Cloudflare cache, then run the 3 checks in `13-quality-assurance-report.md`.
2. In GSC, use **Request indexing** once for `/yono-777/`, `/jaiho-slot/`, `/hi-rummy/` and `/referral-disclosure/`. Don't mass-submit.
3. Apply `deploy/nginx-yonojeetogame.conf` (301s, www redirect, headers) in aaPanel.
4. **Get Indian legal advice** on referral links to real-money games under the 2025 Act. It bans promoting online money games, and that's the largest risk beyond SEO.
5. Apply the same disclosure and `sponsored` fixes to **yonocompany.com**, which uses the same model.

## Remaining risks
- **No guaranteed recovery date.** Recovery happens as Google re-assesses the site, often over weeks to months.
- The December 2026 core update (preannounced) will add noise.
- The cross-brand Download buttons and the referral-first business model remain quality risks.

## Not completed (no access)
- Crawl stats, Core Web Vitals and Links reports (UI only).
- Nginx/Cloudflare logs.
- Live competitor SERPs (no SERP API).
- GA4 admin settings (consent, filters).

## Files
`01` baseline · `02` Google updates · `03` GSC · `04` GA4 · `05` technical · `06` infrastructure · `07` content · `08` competitors · `09` domain · `10` root cause · `11` plan · `12` changelog · `13` QA · `14` monitoring · CSVs · `rollback-instructions.md`
