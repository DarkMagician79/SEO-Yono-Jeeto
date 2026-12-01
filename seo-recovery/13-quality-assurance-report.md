# 13 — QA report (local build, 2026-12-01)

| Check | Result |
|---|---|
| `npm run build` | ✅ 87 HTML files built; guard: "174 referral links, all rel=sponsored" |
| Guard negative test (one rel removed from `dist/index.html`) | ✅ Fails with exit 1 and names the offending link; passes again after restore |
| `npx astro check` | ✅ 0 errors, 0 warnings |
| `npm run seo:audit` | ✅ 81 pages audited, 0 blocking errors (17 editorial warnings, all pre-existing) |
| `npm run audit:routes` | ✅ 0 missing HTML, 0 robots-meta mismatches, 0 drafts leaked into the sitemap |
| Unqualified referral links in `dist/` | ✅ 0 (was 174 live) |
| "(authorized source)" / "Download status" in `dist/` | ✅ 0 pages (was 58) |
| `/referral-disclosure/` built and in `sitemap-0.xml` | ✅ |
| Mobile render, `/yono-777/` at 390×844 (Playwright) | ✅ Download button and referral note render; layout unchanged. One spacing glitch ("verified.Disclosure") was found and fixed |
| Canonical, robots meta, JSON-LD | Unchanged templates. The crawl agent found all valid on the live site; the FAQ schema now carries the corrected answer text |

## Production
**Not yet deployed.** Production still serves the pre-fix version (verified 2026-12-01: `rel="noopener noreferrer"`, "(authorized source)"). After deploying, verify with:

```
curl -s https://yonojeetogame.com/yono-777/ | grep -c 'rel="sponsored nofollow'
curl -s -o /dev/null -w '%{http_code}\n' https://yonojeetogame.com/referral-disclosure/
curl -s https://yonojeetogame.com/sitemap-0.xml | grep -c referral-disclosure
```

Expected: the first returns ≥1, the second 200, the third 1. Purge the Cloudflare cache if the old HTML persists.
