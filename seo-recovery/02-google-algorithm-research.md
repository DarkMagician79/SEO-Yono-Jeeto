# 02 — Google Algorithm / Policy Research (yonojeetogame.com incident)

- Prepared: 2026-12-01 (all sources accessed 2026-12-01)
- Incident: GSC impressions ~57-70/day on 2026-11-18..20 dropped to exactly 0 on 2026-11-21, ~0-2/day through 2026-11-29. The drop was site-wide and happened in one day.
- Method: WebSearch plus direct fetches of Google's Search Status Dashboard, Search Central docs, the Search Console Help data-anomalies page and third-party news. If a page could not be fetched, that is stated below.

## 1. Dated timeline (2026-10-15 to 2026-12-01)

All Google dashboard times are US/Pacific.

| Date | Event | Type | Status | Source |
|---|---|---|---|---|
| 2026-10-11 | GSC performance report lag of about 64 hours reported (outside the window, included for context) | Search Console reporting | Third-party (SER) | https://seroundtable.com/google-search-console-performance-report-delayed-42271.html |
| 2026-10-16, 10-20/21, 10-24, ~10-27 | Unconfirmed ranking volatility / "unconfirmed updates" | Ranking chatter | Third-party | https://www.seroundtable.com/google-search-ranking-volatility-chatter-october-20-21-42347.html ; https://seroundtable.com/google-search-ranking-volatility-heated-42373.html ; https://seroundtable.com/google-search-ranking-volatility-november-9th-42486.html |
| 2026-11-08/09 | Volatility spike (UK, Semrush sensor) | Ranking chatter | Third-party | https://seroundtable.com/google-search-ranking-volatility-november-9th-42486.html |
| 2026-11-09 to 11-11 | "A logging error caused a decrease in impressions" in the **Generative AI in Search** performance data. Google says this affects data logging only | GSC data anomaly | **CONFIRMED (Google)** | https://support.google.com/webmasters/answer/6211453 |
| 2026-11-10 10:06/10:07 PST | **November 2026 core update** released: "applies globally and to all languages", "may take up to 2 weeks" | Ranking (core) | **CONFIRMED (Google)** | https://status.search.google.com/incidents/WLxcJyC6jMWMfryxsKMc |
| 2026-11-13/14 | Peak of core-update volatility in tools (Glenn Gabe estimates 11-13). Mixed winners and losers. No gambling niche named | Ranking chatter | Third-party | https://seroundtable.com/google-november-2026-core-update-ranking-volatility-42543.html |
| 2026-11-16 | SER: chatter about the core update "more muted than most". GSC performance data "lagging" | Third-party | Third-party | same as above |
| 2026-11-20 | Gabe update (quoted by SER): rollout expected to finish early the following week, no major reversals | Third-party | Third-party | same as above |
| **2026-11-21** | **No Google-confirmed event of any type** (ranking, spam, crawling, indexing, serving or Search Console). No third-party volatility post for 11-19 to 11-23 found | — | Absence confirmed on dashboard | https://status.search.google.com/summary |
| 2026-11-24 06:03 PST | November 2026 core update "rollout was complete as of November 24, 2026" (duration 13 d 20 h) | Ranking (core) | **CONFIRMED (Google)** | https://status.search.google.com/incidents/WLxcJyC6jMWMfryxsKMc |
| 2026-11-24 07:03 PST | **December 2026 core update *preannounced***: it covers how systems understand complex queries and personalized results, applies to all locations and languages, and is "planned to roll out during December 2026". It had **not started** on 11-24 | Ranking (core), informational | **CONFIRMED (Google)** | https://status.search.google.com/incidents/AXrqxXXdtSjj3672ux7X |
| 2026-11-24 | SER posts: "November 2026 Core Update Has Completed Rolling Out" and "December 2026 Core Update Preannounced" (titles seen on category page, articles not fetched) | Third-party | Third-party | https://www.seroundtable.com/category/google-updates |
| 2026-11-29 | SER: "Google Search Ranking Volatility - The Calm Before The Storm" (title only) | Third-party | Third-party | https://www.seroundtable.com/category/google-updates |

Status dashboard state on 2026-12-01: under **Crawling** and **Indexing**, "No recent incidents reported". The **Search Console** product shows no incidents. The last spam update was the **September 2026 spam update** (started 2026-09-24, lasted 13 d 16 h, so it ended around 2026-10-08). No spam update falls in the window. Sources: https://status.search.google.com/summary and https://status.search.google.com/products/rGHU1u87FJnkP6W2GwMi/history

Full 2026 ranking list from the dashboard, for reference: Feb 5 Discover update; Mar 24 spam; Mar 27 core; May 21 core; Jun 24 spam; Aug 18 spam; Sep 24 spam; Nov 10 core; Nov 24 December core (preannounce). A Serving incident on 2026-02-24 lasted 15 minutes.

Note: `https://developers.google.com/search/updates/ranking` now returns a 301 redirect to the dashboard ranking history page above.

## 2. Do the "November 2026" and "December 2026" core updates exist?

- **November 2026 core update: exists (CONFIRMED).** Start 2026-11-10 10:06 PST, end 2026-11-24 06:03 PST.
- **"December 2026 core update starting Nov 24": partly wrong.** On 2026-11-24 Google only **preannounced** it, to roll out "during December 2026". Nothing confirms it started rolling out on Nov 24. In any case it postdates the Nov 21 drop.

## 3. Spam policy and India real-money-gaming (RMG) context

| Date | Item | Status | Source |
|---|---|---|---|
| 2025-08-22 | Promotion and Regulation of Online Gaming Act, 2025 receives Presidential assent. It bans online money games (skill or chance) in s.5, bans their ads/promotion in s.6 and bans payment facilitation in s.7 | Confirmed (official text) | https://www.indiacode.nic.in/bitstream/123456789/22148/1/a2025-32.pdf |
| 2025-08-01/11 | DGGI notice asking Google to block 6 gambling sites within 36 h (IT and tax laws). The report does not say which Google surface was affected | Third-party news | https://www.goodreturns.in/news/online-gaming-gst-crackdown-google-to-block-6-gambling-sites-including-mgm91-247majestic-in-36-hou-1448753.html |
| 2026-01-07 / 01-21 | Google **Ads** policy: rummy and daily fantasy sports ads no longer allowed in India from 2026-01-21. This covers **ads only**, not organic search | Third-party report of a Google policy change | https://agbrief.com/news/india/15/01/2026/google-india-bans-rummy-fantasy-sports-advertising-from-january-21st/ |
| 2026-01-16, 2026-03 | Govt s.69A blocks: 242 links (Jan) and about 300 sites/apps (Mar). Cumulative total about 8,400 | Third-party news | https://www.businesstoday.in/technology/story/govt-blocks-300-betting-gambling-websites-and-apps-in-fresh-crackdown-521653-2026-03-20 ; https://www.yogonet.com/international/news/2026/01/20/117230-india-shuts-242-illegal-betting-and-gambling-websites-under-online-gaming-law |
| 2026-05-01 | Act and Online Gaming Rules 2026 in force (sources conflict on the in-force date) | Third-party | https://sigma.world/news/india-bans-online-money-games-new-rules-from-1-may/ (not fetched) |
| 2026-07-29 | Online Gaming Authority of India advisory: app stores, cloud providers, telecoms/ISPs, banks, social media, streaming and ad agencies must disable online money games, block payments and pull ads. **Search engines are not named** in the report | Third-party news | https://www.gambling.com/in/news/india-orders-app-stores-and-banks-to-cut-off-online-money-games-as-site-blocks-near-8-400 |
| 2026-11-11 | Reuters: India issued some takedown orders based on fake High Court orders. 95 betting-site blocks revoked | Third-party news | https://www.thestar.com.my/news/world/2026/11/11/exclusive-india-ordered-website-takedowns-on-fake-court-orders-reuters-finds-police-launch-probe |

- Google spam policies (https://developers.google.com/search/docs/essentials/spam-policies) have **no gambling-specific policy**. The relevant policies are scaled content abuse, thin affiliation, doorway abuse, site reputation abuse, legal removals, and scam and fraud. Casino content appears only as an example. No last-updated date is shown.
- **I found no Google announcement and no credible report that Google Search began filtering or removing Indian real-money-gaming content in organic results** in 2026, including around Nov 2026. Google's confirmed RMG change is to Ads. Any per-URL removal would go through **legal removals** (a government or court order). It would show in Search Console as a legal notice or in Lumen, not as a dashboard event.
- One page could not be fetched: https://sigma.world/news/indian-authority-flags-6-gambling-sites-asks-google-to-act/ returned 403.

## 4. Google's official guidance on drop shapes

Source: https://developers.google.com/search/docs/monitor-debug/debugging-search-traffic-drops

- The guide's chart captions are: "Large drop from an algorithmic update, site-wide security or spam issue"; "Seasonality"; "Technical issue across your site, changing interests"; and "Reporting glitch".
- On technical issues: "errors that can prevent Google from crawling, indexing, or serving your pages". They "can be site-wide (for example, your website is down) or page-wide". Page-level issues give "a slower drop in traffic".
- On spam: non-compliant content "might rank lower in results or not appear in results at all". The guide says to check the Manual Actions report and the Security Issues report.
- On reporting glitches: "change in the data processing or a logging error". It says to check the Search Console Data Anomalies page. That page has no entry for Nov 19-30, 2026 (https://support.google.com/webmasters/answer/6211453).
- On updates: some changes "can take effect in a few days, while others could take several months". The guide does not use the word "sudden".

What this means here: a drop to **exactly 0** across a whole site, in one day, that persists does not look like a core update. Core updates re-rank pages, so traffic drops partially and gradually, and the core update's volatility peaked Nov 13-14. Google's own categories that fit a full drop to zero are: (a) site-wide removal from the index (a manual action for spam, a security issue, or a legal/removals request), (b) a site-wide technical block (robots.txt, noindex, 5xx or DNS, firewall/Cloudflare blocking Googlebot, or a domain/property change), or (c) a reporting glitch. Option (c) is unlikely because no anomaly is listed and the drop persisted for 9 or more days.

## 5. Confirmed vs third-party vs speculation

**Confirmed by Google**
- November 2026 core update: 2026-11-10 10:06 PST to 2026-11-24 06:03 PST.
- December 2026 core update was only preannounced on 2026-11-24 07:03 PST, to roll out in December 2026.
- Crawling and Indexing show no incidents. Search Console shows no dashboard incident. No spam update ran Oct 15 to Dec 1. The last one was the September 2026 spam update, Sep 24 to about Oct 8.
- GSC data anomaly Nov 9-11 affected only the Generative AI in Search impressions logging. There is no anomaly entry for Nov 20-29.
- Google spam policies contain no gambling-specific rule.

**Third-party observations**
- Core-update volatility peaked Nov 13-14. Chatter was muted, there were mixed winners and losers, and no gambling/RMG niche was singled out (SER, 2026-11-16).
- GSC performance data was reportedly lagging in mid-November (SER).
- Google Ads stopped rummy and DFS ads in India from 2026-01-21 (AGBrief).
- Indian govt blocking under s.69A continues (about 8,400 sites). The OGAI advisory of 2026-07-29 targets app stores, ISPs, banks and ad agencies, not search engines.
- No third-party report of Google volatility specifically on Nov 19-23, 2026 was found.

**Speculation (mine, unverified)**
- The site was about a month old, so it may have been re-evaluated in the last days of the core-update rollout (Nov 20-24). That could explain lower rankings. It is a weak explanation for an exact zero overnight.
- The site could have been hit by a manual action (thin affiliation, scaled content abuse, doorway abuse), an India legal-removal order, or a technical block. None of these appears on public Google channels. Each must be verified in GSC (Manual Actions, Security Issues, Removals, Page indexing, URL Inspection) and in server logs.

## 6. Bottom line for Nov 20-21, 2026

Google confirmed **no ranking, spam, crawling, indexing, serving or Search Console incident on or around 2026-11-21.** The only active confirmed event was the tail end of the November 2026 core update (Nov 10-24). Its main impact was Nov 13-14, and core updates do not usually take a whole site to zero impressions in one day. Taken together with Google's drop-pattern guidance, the most plausible causes are site-specific: a manual action, a security issue, a removal/legal action, or a technical or indexing failure (robots, noindex, server/WAF blocking Googlebot, DNS). These should be checked in GSC and logs first. A public algorithm or policy event does not explain it.
