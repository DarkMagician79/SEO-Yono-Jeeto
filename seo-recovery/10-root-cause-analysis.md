# 10 — Root cause analysis

Data: GSC Search Analytics API (`dataState: all`) 2026-10-01 → 2026-12-01; URL Inspection API for 77 URLs, run 2026-12-01; GA4 Data API, properties 564221941 and 566191035; live crawl 2026-12-01 (`05-technical-seo-audit.md`); content audit (`07-content-quality-audit.md`); Google Search Status Dashboard (`02-google-algorithm-research.md`). Manual Actions and Security Issues were checked by the owner in the GSC UI on 2026-12-01: "No issues detected".

## Shape of the incident

| Period | Days | Clicks | Impressions | Impr/day |
|---|---:|---:|---:|---:|
| 2026-11-13 → 11-20 | 8 | 31 | 289 | 36.1 |
| 2026-11-21 → 11-30 | 10 | 0 | 5 | 0.5 |

- The drop is a **single-day cliff** (57 impressions on Nov 20, 0 on Nov 21). It covers the whole site, every template (app pages, blog, legal, home), both devices and every country.
- All 5 post-drop impressions come from `/yono-777/` and the homepage. **No query rows exist after Nov 21.**
- **All 77 inspected URLs are "Submitted and indexed".** Google's selected canonical equals the declared canonical on all of them. Fetch: SUCCESSFUL, robots ALLOWED, INDEXING_ALLOWED. Googlebot crawled 9 URLs successfully on Dec 1.
- **The site is indexed, crawlable and still being crawled, but Google has almost entirely stopped showing it.** That pattern points to a site-level demotion decided after crawling, not to an access or indexing failure.

## Hypotheses

| # | Hypothesis | Classification | Evidence for | Evidence against |
|---|---|---|---|---|
| 1 | November 2026 core update (Nov 10 → Nov 24) | **Possible, minor at most** | The drop sits inside the rollout window. | Core updates re-rank gradually; they don't zero a whole site overnight. SER reports peak volatility on Nov 13-14, when this site was *gaining*. |
| 2 | Technical crawl or rendering failure | **Ruled out** | — | 77/77 URLs fetched successfully. Googlebot UA gets identical 200 HTML. Content is in raw HTML. |
| 3 | Canonicalization errors | **Ruled out** | — | 0 canonical mismatches in URL Inspection. |
| 4 | Hosting, CDN or firewall blocking Googlebot | **Ruled out** for the current state | — | Successful Googlebot fetches on Nov 21, 23, 28-30 and Dec 1. No Cloudflare challenges. |
| 5 | GSC reporting anomaly | **Ruled out** | — | No GSC incident on the Status Dashboard. GA4 independently shows organic sessions falling from 16–18/day to about 0. |
| 6 | GA4 tracking problem | **Ruled out** | — | GA4 still records Direct and Referral sessions after Nov 21. The drop matches GSC. |
| 7, 8 | Quality reassessment, thin affiliation, undisclosed referral links | **Highly probable (co-equal), evidence is timing only** | On **Nov 19** (05:13 UTC) every app page and the homepage gained outbound referral links (`?code=`) to rotating real-money-gaming domains (e.g. `yono777register2027.com`). They were **not** marked `rel="sponsored"`/`nofollow` (Google link-spam policy) and had **no disclosure**. The pages called the links "(authorized source)" and "Download status: verified" while their own text said the links were unverified. 9 "Download X" buttons led to a different brand's domain. For 35 of the 77 URLs, the latest Googlebot crawl was on Nov 18-20, so Google saw the new version before Nov 21, when impressions hit zero. | No manual action, so this is algorithmic (consistent with SpamBrain-style site-level classification), and that can't be proven from outside Google. |
| 9 | Duplicate content | **Unsupported as a cause** | About 36% template boilerplate per app page. | Max pairwise Jaccard 0.43, median 0.13; no near-duplicates. |
| 10 | Keyword cannibalization | **Unsupported** | — | Each query maps to one page; the volume is tiny. |
| 11 | New-domain volatility (early test rankings withdrawn) | **Highly probable (co-equal)** | Domain registered **2026-11-13** (RDAP), so 8 days old at the peak. New sites commonly get brief trial rankings that are then withdrawn while Google assesses them. Volumes were tiny: 36 impressions/day across 66 pages is about 0.5 per page per day, so a fall to near zero is less dramatic than it looks. | Doesn't explain why the fall was a single-day cliff rather than a slide, though small samples can look like cliffs. |
| 12 | Manual action or security issue | **Ruled out** | — | Owner checked the GSC UI on 2026-12-01: no issues. |
| 13 | Search demand or competitor shift | **Unsupported** | — | Demand doesn't fall to zero for all 24 queries in one day. |
| 14 | Historical domain issues | **Ruled out** | — | Registered 2026-11-13; no Wayback snapshots; no prior owner. |

Also noted, **not causal**: the six deleted slugs serve 200 + meta-refresh + noindex instead of 301 (live from Nov 23, after the drop); `www` serves a duplicate (canonicalised). On YMYL-adjacent topics, India's Online Gaming Act 2025 bans the promotion of online money games. Google has no published Search policy specific to it, but the site promoted real-money operators and its legal pages described outdated law.

## Conclusion

**Two explanations fit the evidence equally well, and the data can't separate them. Most likely both contributed:**

1. **Referral-link and trust-label signals.** The Nov 19 change turned a young informational site into one whose main action is undisclosed, unqualified referral links to real-money gaming operators, with contradictory "verified/authorized" labels. The **only evidence linking this to the drop is timing** (2 days). Google doesn't confirm algorithmic classifications.
2. **New-domain trial rankings withdrawn.** The site was 8 days old at its peak, and the volumes were small enough that losing early test rankings would look exactly like this.

**What is certain:** the drop is real (GSC and GA4 agree), the site is fully indexed and crawlable, there is no manual action, and no technical fault exists. **What is not certain:** which of the two causes dominates. **Overall confidence in the diagnosis: medium.**

**What this means for recovery:**
- The fixes made on 2026-12-01 (sponsored rel, disclosure, removing false labels) are **required by Google's policies and correct regardless of cause**, but they **may not on their own bring traffic back**.
- If cause 2 dominates, recovery depends mainly on time and on building content that's useful in itself (P2 in `11-prioritized-recovery-plan.md`).
- There's no reconsideration request for an algorithmic assessment. No recovery date can be promised.

**Legal-text caveat:** the Online Gaming Act 2025 wording added to the FAQ, Disclaimer, Terms and disclosure page is based on the research agent's sources (indiacode.nic.in link in `research-sources.md`). The lead investigator didn't read the Act directly, so the owner should have it checked.
