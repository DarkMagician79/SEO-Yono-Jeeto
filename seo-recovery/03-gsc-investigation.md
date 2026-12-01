# 03 — Search Console investigation

Script: `seo-recovery/scripts/gsc-forensics.mjs --inspect` (read-only). Raw data: `data/gsc-raw.json`, `data/url-inspection.json`.

## Properties in the account
- `https://yonojeetogame.com/` (siteOwner)
- `https://yonocompany.com/` (siteOwner). This is a second Yono-games directory by the same owner, registered 2026-09-14, live with referral links. GA4 shows its traffic starting 2026-11-29, so it is not a cause of this incident. See the risk in `11-prioritized-recovery-plan.md`.

## URL Inspection (77 URLs: 71 sitemap URLs + 6 deleted slugs)
- **Coverage:** 77/77 "Submitted and indexed". This confirms the owner's statement that the pages are indexed.
- **Fetch status:** pageFetchState SUCCESSFUL, robotsTxtState ALLOWED, indexingState INDEXING_ALLOWED, crawledAs MOBILE on all 77.
- **Canonicals:** Google's selected canonical matches the declared canonical on all of them.
- **Latest crawl dates:** Nov 14-17: 13 · Nov 18-20: 35 · Nov 21-23: 6 · Nov 28-Dec 1: 23. Google keeps crawling the site normally after the drop.
- **Deleted slugs:** they still show as indexed, from crawls before the Nov 23 meta-refresh went live (e.g. `/bet-213/` last crawled Nov 14). They will drop out as Google recrawls them. The Nginx 301 rule in `deploy/nginx-yonojeetogame.conf` makes that cleaner.

## Priority pages

| Page | Pre (11-13→20) impr / clicks / pos | Post | Status |
|---|---|---|---|
| /bet-213/ | 34 / 9 / 7.1 | 0 | Deleted 11-19 by the owner; the loss here is by design |
| /yono-777/ | 19 / 6 / 4.1 | 4 impr, pos 3–4 | Indexed, crawled 12-01; still occasionally shown |
| /jaiho-slot/ | 15 / 4 / 8.5 | 0 | Indexed, crawled 11-21 |

## Indexed but not competitive
Every page is in the index. **Indexing only makes a page eligible to appear.** Google is choosing not to show this site's pages, at any position, for queries it previously ranked for at positions 3–10. That points to a site-level quality or spam assessment, not to a crawling or indexing failure.

## Sitemaps
`/sitemap-index.xml` was last submitted and downloaded on 2026-11-22, with 0 errors, 0 warnings and 71 URLs submitted. Its "indexed: 0" counter conflicts with URL Inspection. URL Inspection is authoritative, and this counter is known to be unreliable.

## Not available via the API
Page indexing (aggregate), Crawl stats, Core Web Vitals, HTTPS, Links and Removals aren't exposed by the API. The owner checked Manual actions and Security issues in the UI: **no issues detected** (2026-12-01). It's worth checking Removals in the UI to confirm no removal request exists.
