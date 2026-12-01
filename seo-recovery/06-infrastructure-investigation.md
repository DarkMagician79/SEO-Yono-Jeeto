# 06 — Deployment and infrastructure investigation

Dates in UTC. Commits are taken from `git log`, which is recorded in +08:00.

| When (UTC) | Change | Relevance |
|---|---|---|
| 2026-11-13 05:25 | Domain registered (RDAP) | Site is brand new |
| 11-13 16:09 | Initial commit; site live shortly after | — |
| 11-13 18:45 → 11-14 04:48 | Redesign, 60 app pages published, IndexNow key, hero image work | First impressions 11-13 |
| 11-16 16:34 | 123 Rummy added | — |
| **11-19 04:00 → 05:13** | **`d234a8a`, `bb23b6b`, `12fb186`, `2bd2524`: download links for 57 apps (referral `?code=` URLs to rotating domains), 8 listings deleted, Cash Rummy renamed, Jeet Spin and Winrummy added** | **Last change before the drop.** Turned every app card and page into an undisclosed, unqualified referral link. |
| 11-19 → 11-20 | Googlebot re-crawled 35 URLs (latest crawl in this window) | Google saw the new version |
| **11-21** | **Impressions 0** | Incident |
| 11-22 18:53 | Sitemap resubmitted | — |
| 11-22 18:14 → 11-23 05:39 | `2384e69` meta-refresh redirects for deleted slugs + GSC script; `5b2ef6f` download text reworded; `1a1b6f7` unique app openings; `06752e9` Rush Gala. Deployed 11-23. | After the drop, so not causal |
| 11-30 17:14 | Registry "last changed" on the domain (RDAP) | Unknown change at the registrar (nameservers, lock or contact?). The owner should check, though it came after the drop. |

## Checked and clean (live, 2026-12-01)
- Every sitemap URL returns 200, with the same response for Googlebot UA and Chrome UA.
- robots.txt is `Allow: /`. There is no X-Robots-Tag and no stray noindex.
- The Let's Encrypt certificate is valid until 2027-02-11.
- Cloudflare proxies the site and shows no challenge or 403/503 for 60 parallel bot-UA requests.
- The average response time is 0.37 s.
- Googlebot's successful fetches on 11-21, 11-23 and 11-28 → 12-01 (URL Inspection) confirm real-Googlebot access after the drop.

## Not available
aaPanel/Nginx access logs, Cloudflare firewall events and DNS change history can't be reached from this workstation. Real-Googlebot fetches succeed, so a block is already excluded without them.

## Config findings (not causal, fixes staged)
- The Nginx 301 rule for deleted slugs and the security headers in `deploy/nginx-yonojeetogame.conf` were never applied on the server. The live site has neither.
- `www.` serves a duplicate copy, and the server hostname/IP serve the site (GA4 hostnames). A www→apex rule has been added to the snippet.
