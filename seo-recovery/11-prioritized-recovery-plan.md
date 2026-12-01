# 11 — Prioritised recovery plan

Status key: ✅ done in code (this session) · 🔧 owner action on the server or in GSC · 📝 recommended, not done.

## P0 — critical (confirmed issues)
There was no crawler block, noindex, canonical, sitemap, server or analytics failure, so there is no P0 technical repair to make. The decisive issue sits in P1.

## P1 — the probable cause: referral links and trust signals
1. ✅ Mark every referral link `rel="sponsored nofollow noopener noreferrer"` in `src/components/DownloadCTA.astro`. This covers 174 links in the build, including 57 on the homepage. The owner approved this on 2026-12-01.
2. ✅ Add a visible referral note under every app-page Download button, a homepage directory note, a footer note and link, and a new `/referral-disclosure/` page.
3. ✅ Remove the false trust labels:
   - "(authorized source)" is replaced with "Referral link to X, supplied to this directory and not independently verified".
   - The quick-fact "Download status: verified" becomes "Download link: Referral link (destination not independently verified)".
   - The FAQ answer (and its FAQ schema) and the Disclaimer no longer claim that links were checked against official sources.
4. ✅ Correct the outdated legality text in the FAQ, Disclaimer and Terms ("varies by state / skill vs chance") to reflect India's Promotion and Regulation of Online Gaming Act, 2025. Add an 18+ notice.
5. 🔧/📝 **9 cross-brand Download buttons** (e.g. Spin Lucky → mahagames-a.com). The owner chose to keep them on 2026-12-01. **Residual risk:** a "Download X" button that lands on brand Y reads as misleading. The new source line under the button now names the real destination domain, which partly mitigates it.
6. 📝 **Legal review.** The 2025 Act prohibits *promoting* online money games. The owner should get Indian legal advice on whether operating referral links is permissible at all. This is the largest business risk, separate from SEO.

## P2 — content and structure (recommended next, from `07-content-quality-audit.md`)
7. 📝 Build verifiable "rules" content, the one proven informational demand:
   - Expand `/blog/teen-patti-rules/`.
   - Add a general rummy rules guide and link it from `/hi-rummy/` and `/ok-rummy/` ("hii rummy rules" had 19 impressions, 0 clicks).
8. 📝 Cut the shared template text (about 36% of each app page) by moving generic install and safety text into one hub guide that app pages link to.
9. 📝 Consolidate the weakest Spin pages (`/spin-lucky/` ↔ `/spin-winner/` at 0.43 similarity). Consider noindexing `/spin-lucky/` if it can't be made distinct.
10. 📝 Add sourced, app-specific facts following the `/jeet-spin/` model. Never invent ratings, bonuses or payouts.

## P3 — stability and hygiene
11. 🔧 Apply `deploy/nginx-yonojeetogame.conf` in aaPanel:
    - real 301s for the 6 deleted slugs
    - the www→apex redirect
    - security headers
    - a default server that doesn't serve the site on the raw IP or `contaboserver.net` hostname
12. 📝 Add a `rel`/disclosure regression check to `npm run seo:audit`, so referral links can't ship without `sponsored`. A future change could otherwise silently drop it.
13. 🔧 Exclude `127.0.0.1` / internal traffic in the Yono-Company GA4 property.
14. 🔧 **yonocompany.com** is a second Yono directory with the same referral-link model and the same owner. Apply the same disclosure and `sponsored` fixes there, and avoid duplicating content between the two sites, so it doesn't look like a site network.

## What not to do
- Don't request indexing for all URLs repeatedly. Every page is already indexed.
- Don't buy links, file a disavow, or change domain.
- Don't mass-delete or mass-noindex pages.
- Don't add fake reviews, ratings or authors.
