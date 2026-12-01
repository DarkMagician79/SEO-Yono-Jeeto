# 01 — Baseline performance (verified from GSC API, 2026-12-01)

Source: `data/gsc-raw.json` (Search Analytics API, web search, `dataState: all`, 2026-10-01 → 2026-12-01). The owner's exported report matches: 31 clicks, 294 impressions, 66 pages, 24 queries, avg position 7.5.

| Date | Clicks | Impr | Avg pos |
|---|---:|---:|---:|
| 11-13 | 1 | 1 | 1.0 |
| 11-14 | 2 | 6 | 2.7 |
| 11-15 | 3 | 25 | 7.0 |
| 11-16 | 4 | 29 | 7.1 |
| 11-17 | 7 | 37 | 9.2 |
| 11-18 | 3 | 64 | 5.5 |
| 11-19 | 4 | 70 | 10.6 |
| 11-20 | 7 | 57 | 6.4 |
| 11-21 | 0 | 0 | — |
| 11-22 | 0 | 2 | 3.0 |
| 11-23 | 0 | 0 | — |
| 11-24 | 0 | 1 | 5.0 |
| 11-25 | 0 | 1 | 3.0 |
| 11-26 → 11-30 | 0 | 1 (11-28) | — |

A dash means no data. It is not position 0.

| Comparison (daily averages) | Pre | Post | Change |
|---|---:|---:|---:|
| Launch–11-12 | 0 / 0 | — | Site had no data before 11-13 (domain registered 11-13) |
| 11-13→11-20 vs 11-21→11-30 impressions | 36.1 | 0.5 | **−98.6%** |
| Clicks | 3.9 | 0 | **−100%** |
| Equal 8-day windows (11-13→20 vs 11-21→28) | 289 impr | 5 impr | −98.3% |
| Rolling 7-day impressions ending 11-20 / 11-27 / 11-30 | 288 | 5 | 3 |

**Breakdown, pre → post:**
- **Device:** mobile 217 → 5 impressions, desktop 71 → 0, tablet 1 → 0.
- **Country, pre-drop impressions:** India 182, Philippines 55, 31 others small. Post-drop: essentially none anywhere.
- **Search types:** image, video, news and Discover had 0 throughout. Search appearance has no rows.
- **Queries:** all 24 known queries are app-name navigational or "rules" informational queries. None is a branded "yono jeeto" query. Most impressions (about 240 of 289) came from anonymised queries GSC doesn't list.

The decline is site-wide across every page template, device and country, for both branded and non-branded queries. See `affected-pages.csv` and `affected-keywords.csv`.
