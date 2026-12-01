# 14 — 30-day recovery monitoring plan

Day 0 = the day the fixes are deployed to production.

## How to pull data
Run `npm run seo:recovery:pull` in `d:\Yono-Jetto`. It refreshes `seo-recovery/data/` (GSC daily, pages, queries, URL Inspection for all sitemap URLs, GA4 channels) and rebuilds `affected-pages.csv` and `affected-keywords.csv`.
- The Google sign-in expires every 7 days (the OAuth app is in Testing mode). If it fails, run `npm run seo:gsc` first and sign in.
- URL Inspection costs about 77 of the 2,000 daily quota. Run it at the checkpoints only.

GSC data lags 2–3 days. Judge only complete days, and compare daily averages.

## Checkpoints

| Day | What to check | Healthy signal |
|---|---|---|
| 1 | Production verification commands in `13-quality-assurance-report.md`. In GSC → URL Inspection: inspect `/yono-777/`, `/jaiho-slot/`, `/hi-rummy/`, `/referral-disclosure/` and click **Request indexing** once each. **Don't** mass-request. | Live HTML shows `sponsored`; the 4 requests are accepted |
| 3 | GSC → Settings → Crawl stats: no host errors, no 5xx spike. URL Inspection pull: lastCrawl dates after Day 0 on several pages | Google re-crawling the fixed pages |
| 7 | Daily impressions and the number of pages with ≥1 impression | Any non-zero trend. Expect nothing yet, which is normal |
| 14 | Per-page and per-query recovery vs `affected-pages.csv` (pre-drop 36 impressions/day). Run the SERP checks in `08-competitor-research.md` | Queries reappearing, even at low positions |
| 21 | Content plan items 7–10 in `11-prioritized-recovery-plan.md` shipped? Re-run the content similarity script | Impressions climbing; unique-text share up |
| 30 | Full review: write `15-day30-review.md` comparing 30-day vs pre-drop daily averages | — |

## Also watch
- **Google Search Status Dashboard** for the **December 2026 core update** (preannounced 2026-11-24). Movement during its rollout can't be attributed to these fixes alone.
- GSC Manual actions and Security issues, weekly.
- GA4 organic sessions by landing page (`ga4-pull.mjs`).
- `npm run build` must keep printing "Referral link check passed".

## Expectations
Recovery from an algorithmic quality classification isn't instant and isn't guaranteed. Google re-evaluates the site as it recrawls it and as later updates run, often over weeks to months. If there's still no movement by Day 30, the next lever is the content work (P2), not more technical changes.
