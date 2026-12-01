# 05 Technical SEO Audit - yonojeetogame.com

Run date: 2026-12-01 (live state; the state on 2026-11-21 cannot be observed). Tested from a non-Google IP (likely via Cloudflare WARP). I cannot test from real Googlebot IPs, so CF verified-bot / IP-reputation behaviour is not proven. Raw data: `data/crawl.csv` (both UAs, 71 sitemap URLs + 33 extra tests x 2), `data/html/` (mobile-UA HTML snapshots; note files were decoded as ISO-8859-1 by requests, so non-ASCII looks garbled in them, the live bytes are valid UTF-8).

## Verdict
Nothing technical found on the live site can explain a site-wide drop to exactly 0 impressions. Everything is indexable, 200, canonical, unblocked, fast, and identical for Googlebot UA vs Chrome UA.

## Results by category
| Category | Status |
|---|---|
| Crawlability | PASS. robots.txt = `User-agent: *` / `Allow: /` + Sitemap line; sitemap-index -> sitemap-0.xml (71 URLs), all 200 |
| Indexability | PASS. All 71: meta robots `index, follow`, no X-Robots-Tag, self-canonical, unique titles, H1 present, meta description present |
| Cloudflare | PASS. No cf-mitigated header, no 403/503, no "Just a moment" for Googlebot/bingbot/GPTBot/Google-InspectionTool/curl/python UAs; 60 parallel Googlebot-UA requests all 200 |
| Mobile vs Googlebot diff | No difference in status, final URL, title, H1, canonical, robots, word count or byte size for any URL |
| Security/TLS | Let's Encrypt (YE1), wildcard + apex SAN, valid 2026-11-13 to 2027-02-11. HSTS max-age 31536000 present. Nginx headers (XCTO, XFO, Referrer, Permissions) absent |
| DNS | A 104.21.8.181, 172.67.157.163; AAAA 2606:4700:3030::6815:8b5, 2606:4700:3031::ac43:9da3 (Cloudflare proxied); NS drake/walk.ns.cloudflare.com (same via 8.8.8.8); www resolves |
| URL/redirects | http->https 301 OK; no-slash -> slash 301 OK (single hop); ?ref=x self-canonicalizes; www does NOT redirect (200, canonical apex) |
| 404 | Random URLs return true 404 with noindex page (no soft 404). `/404.html` returns 200 (low) |
| JS rendering | Static Astro; main content (180-900+ words) present in raw HTML; only 3 external scripts (GTM etc.), no JS needed |
| Structured data | All JSON-LD parses. No AggregateRating/Review/SoftwareApplication/Offer. No misleading schema |
| Performance | Sitemap pages avg 0.37s (max 0.53s) full response; home 153 KB (br) |
| Internal links | 0 broken, 0 orphans, 0 redirected. 1 draft page linked but noindex/not in sitemap (/blog/android-game-permissions/). Weakest pages have only 1 internal inlink (123-rummy, bingo-101, gogo-rummy, hindi777, ind-slots, inr-rummy) |
| Sitemap | 71 URLs, none redirecting/noindex/non-200/non-canonical. No lastmod at all (sane by absence) |

## Deleted slugs (bet-213, ind-bingo, yes-spin, yn-777, rummy77, 777game)
Confirmed: `/slug/` returns **200**, title "Redirecting to: /", `meta refresh 0;url=/`, `robots noindex`, canonical `/`. No-slash form 301s to slash first. The nginx `return 301` block in the repo is not active. Not site-wide relevant, but a true 301 is stronger.

## Config review
- `astro.config.mjs`: `trailingSlash: 'always'`, `site` correct, sitemap filter excludes non-published routes (works: draft excluded). Astro `redirects` emit meta-refresh stubs (noindex) - cause of the 200s. No config issue affecting indexing.
- `deploy/nginx-yonojeetogame.conf`: try_files fine; the 301 regex, `location = /404.html { internal; }` and security headers are not reflected live (either not pasted or overridden). Caution: `add_header` inside `location /_astro/`, image and sitemap locations will drop server-level headers (nginx inheritance), so XCTO etc. would be missing on those even once applied. Regex `sitemap.*\.xml` unescaped dot. HSTS commented out (CF supplies it).
- Cache: robots.txt has `max-age=14400` (CF), HTML has no Cache-Control.

## Non-technical observations (for caller)
- Last-modified on pages/sitemap = 2026-11-23 05:52 GMT, i.e. a redeploy after the 11-21 drop; pre-drop state unknown here.
- Each app page links out (3x) to referral-like domains without rel=sponsored; combined with templated pages this is a quality/affiliate-policy angle (manual action or helpful-content/scaled-content demotion would be checked in GSC Manual Actions, which I cannot see).
- A drop to *exactly* 0 for all pages is more consistent with a manual action / security issue / property or sitemap-submission problem in GSC, a deindexing event, or a GSC data/property glitch than with anything observable in the crawl.

## Prioritized issues
Critical: none. High: none. Medium: T02 (deleted slugs 200+noindex), T03 (www duplicate). Low: T04-T10. Details in `technical-issues.csv`.
