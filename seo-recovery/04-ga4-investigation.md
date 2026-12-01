# 04 — GA4 investigation

Script: `seo-recovery/scripts/ga4-pull.mjs` (read-only Data API). Raw data: `data/ga4-raw.json`.
- **Account:** "SEO-YONO-JEETO" (416235966).
- **Properties:** "YonoJeeto" (564221941) and "Yono-Company" (566191035).
- **Tagging:** GTM container GTM-M6LXLJMK on the site.

## Sessions by channel, YonoJeeto property

| Date | Organic Search | Direct | Referral | Other |
|---|---:|---:|---:|---:|
| 11-14 | 5 | 35 | — | — |
| 11-15 | 13 | 9 | — | — |
| 11-16 | 9 | 7 | — | 2 unassigned |
| 11-17 | 18 | 10 | — | — |
| 11-18 | 6 | 9 | — | — |
| 11-19 | 16 | 7 | 1 | — |
| 11-20 | 18 | 9 | — | — |
| 11-21 | 5 | — | 1 | — |
| 11-22 | — | 3 | 4 | — |
| 11-23 | 3 | 6 | 1 | — |
| 11-24 → 11-30 | 2 total | 2 total | 1 | — |

## Findings
- **The drop is real, not a tracking failure.** Organic sessions fall from 16–18 a day to about 0, matching GSC. Events still arrive after the drop (Direct and Referral sessions on 11-22, 11-23, 11-30), so the tag works. The 5 organic sessions on 11-21 are a timezone and partial-day effect plus other engines. GA4 "Organic Search" includes Bing etc., while GSC counts only Google.
- **GA4 sessions run above GSC clicks** (e.g. 11-20: 18 sessions vs 7 clicks). That's expected: GA4 counts all search engines and multiple sessions per click. The two metrics are not meant to match.
- **Hostnames:** yonojeetogame.com 1,146 events, www.yonojeetogame.com 19, plus 12 on `vmi3751584.contaboserver.net` and 7 on `156.67.110.184`. The last two mean the site is also reachable by the server's hostname and raw IP, which creates duplicate copies. Low impact, because canonicals point to the apex, but the Nginx default server should not serve the site for unknown hosts.
- **Yono-Company property:** 212 of its events come from `127.0.0.1`, i.e. local development traffic polluting the property. Add a hostname filter or exclude internal traffic.
- **Not verified:** consent-mode configuration and data filters in the GA4 admin UI (not readable with the read-only Data API scope used).
