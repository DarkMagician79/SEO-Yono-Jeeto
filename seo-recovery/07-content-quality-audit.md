# 07 — Content Quality & Search Policy Audit

Date: 2026-12-01 · Scope: built site in `dist/` (build of 2026-11-23, matches HEAD `06752e9`), `src/content/**`, `src/data/app-registry.json`, page templates.
Method: visible `<main>` text extraction → 5-word shingles → pairwise Jaccard (raw and "name-normalized", where the page's own app name is replaced with a token so templated sentences that differ only by name count as duplicates). Policy frame: Google spam policies (scaled content abuse, thin affiliation, doorway pages, site reputation abuse) and helpful-content / YMYL guidance.

Artifacts:
- `seo-recovery/scripts/content-similarity.py` → `data/similarity.csv` (1,653 pairs), `data/page-metrics.csv`, `data/similarity-summary.json`
- `seo-recovery/scripts/build-content-audit.py` → `content-audit.csv` (every built page, with classification and reason)

Nothing in `src/` or `dist/` was modified.

---

## 1. Verdict

| Risk | Level | Why |
|---|---|---|
| **Thin affiliation** | **High** | All 58 indexable app pages carry a referral-coded Download CTA (`?code=…`, 2 per page) to an operator the page itself says is unverified. Main content is mostly "we could not verify X". No referral disclosure anywhere; links are `rel="noopener noreferrer"` only (no `sponsored`/`nofollow`). The home page is a grid of 57 such links. |
| **Scaled content abuse** | **Medium** | Not near-duplicates (max Jaccard 0.43), and the pages contain genuinely page-specific findings. But 58 pages share one template with ~36% identical boilerplate, 100% empty feature lists, 49/58 cite no source URL in their research notes, and pages were bulk-published from a keyword workbook (registry still marks 54 of them as `draft`). The site's own blog lists "the same page template reused for dozens of unrelated apps" as warning sign #1 of a fake app site. |
| **Doorway pages** | Low–Medium | One URL per brand keyword ("X download / APK") whose only action is a referral link is doorway-adjacent; mitigated by distinct, honest per-page findings. |
| **Site reputation abuse** | Not applicable | No third-party hosted content. |
| **YMYL / legal exposure** | **High** | Links promote what are, by the pages' own descriptions and the domains used (`cashrummy777`, `mbmbet14`, `slots-win`, `yono777register2027`), real-money rummy/slots/Teen Patti operators. Only 1 of 58 app pages (`/jeet-spin/`) mentions the Promotion and Regulation of Online Gaming Act, 2025; site-wide legal pages still describe legality as "varying by state and skill vs chance", which predates the Act. |

Overall: **High** risk of being treated as a thin-affiliate / low-value site for real-money gaming, primarily driven by the undisclosed referral CTAs plus contradictory trust labels, not by text duplication.

---

## 2. Near-duplicate analysis (app pages, n = 58, 1,653 pairs)

| Metric | Raw Jaccard | Name-normalized Jaccard |
|---|---|---|
| Mean | 0.121 | 0.134 |
| Median | 0.117 | 0.130 |
| P90 | 0.159 | 0.177 |
| Max | 0.396 | 0.431 |

Distribution (normalized): 0–0.10: 269 pairs · 0.10–0.20: 1,297 · 0.20–0.30: 70 · 0.30–0.40: 13 · 0.40–0.50: 4 · ≥0.50: 0.

Per-page text composition (normalized shingles; "boilerplate" = shingle appears on ≥25% of app pages; "unique" = appears on no other page):

| | Min | Median | Max |
|---|---|---|---|
| Visible main words | 524 | 717 | 1,440 |
| Unique words | 264 | 435 | 1,197 |
| Unique share | 37% | 61% | 87% |
| Boilerplate share | 18% | 37% | 44% |

- 6 pages have <300 unique words; 11 pages are <50% unique; 10 pages have max similarity ≥0.30.
- 40+ shingles appear on **all 58** pages: the "Where does the Download button go? It opens an external link supplied to YONO JEETO for {APP} in a new tab. We haven't verified who runs that site…" FAQ, the "check the developer name and permissions on your device's install screen" advice, the "How to tell if an APK download source is safe" related-guide block, and the facts table "Content status: published / Download status: verified".

Most similar pairs (all in the **Spin cluster**, which shares a long "How spin-style apps typically work" section):

| Pair | Raw | Normalized |
|---|---|---|
| /spin-lucky/ ↔ /spin-winner/ | 0.396 | 0.431 |
| /jaiho-spin/ ↔ /spin-winner/ | 0.392 | 0.426 |
| /spin-101/ ↔ /spin-lucky/ | 0.392 | 0.422 |
| /jaiho-spin/ ↔ /spin-101/ | 0.368 | 0.405 |
| /spin-gold/ ↔ /spin-lucky/ | 0.368 | 0.394 |
| /spin-101/ ↔ /spin-gold/ | 0.360 | 0.392 |
| /spin-101/ ↔ /spin-crush/ | 0.360 | 0.389 |
| /hindi777/ ↔ /jaiho-777/ | — | 0.352 |
| /maha-games/ ↔ /yono-arcade/ | — | 0.321 |

Lowest-uniqueness pages: /jaiho-spin/ (37%), /spin-winner/ (37%), /jaiho-777/ (38%), /spin-101/ (39%), /hindi777/ (41%), /spin-lucky/ (41%), /spin-crush/ (42%), /spin-gold/ (43%). Most unique: /123-rummy/ (87%), /jeet-spin/ (85%), /win-rummy/ (83%), /mbm-bet/ (77%), /yono-games/ (76%).

Interpretation: similarity is well below the levels that look like spun copies, so this is not classic duplicate content. The scaled-content signal comes from the uniform structure and the fact that the "unique" part of most pages is a single dated search result summary ("no developer found", "aggregator X claims Y") rather than first-hand information.

---

## 3. Per-app-page findings (all 58)

Verified from source/registry; see `content-audit.csv` for per-URL detail.

| Signal | Count | Notes |
|---|---|---|
| Referral-coded download link (`?code=`) | **58 / 58** (59 in registry) | 2 links per page (hero + sidebar). Two domains literally contain "referral": `jaihoreferral8.com` (/jaiho-arcade/), `yonoreferral1.com` (/yono-arcade/). |
| Referral / affiliate disclosure on page | **0 / 58** | Also absent site-wide. |
| `rel="sponsored"` or `nofollow` on referral links | **0 / 58** | Only `noopener noreferrer`. Google requires paid/affiliate links be qualified. |
| CTA source label "authorized source" + facts table "Download status: verified" | 58 / 58 | Directly contradicts the same page's text: "a link supplied to this directory that hasn't been independently verified". Registry `sourceType` is `authorized-source` and `download.status` is `verified` for every link, with `verifiedAt: null` and `notes: "Owner-supplied download link."` |
| Identity verified | 0 / 58 | 57 `unverified`, 1 `needs-review`. |
| Features list populated | 0 / 58 | |
| Research references with a source URL | 9 / 58 | 48 pages have one generic research note; /rush-gala/ has none. |
| Online Gaming Act 2025 / legality note | 1 / 58 | /jeet-spin/ only (also /win-rummy/ discusses real-money status). |
| Registry `content.status` = draft while page is indexed | 54 / 58 | Registry `publishReason`: "editorial content is not indexable until evidence is added". Markdown frontmatter overrides it to `published`. |
| Misleading titles ("official", "latest APK", "earn money") | **0** | Titles are finding-led ("Spin Lucky – apkmody Says Not Available"). Four titles contain "APK" in a warning context. Good. |
| Earnings/bonus/withdrawal claims presented as fact | **0** | Bonus/withdrawal figures appear only as quoted, explicitly unverified third-party claims (e.g. /jaiho91/, /ind-rummy/, /rummy888/). Good. |
| Schema | 58 / 58 FAQPage + BreadcrumbList | No SoftwareApplication, ratings or review markup (good, nothing invented). FAQPage brings no rich-result eligibility for this site type; harmless but low value. |

**Download domains that do not match the listed app** (users are sent to a different brand; each looks like a cross-promoted referral):

| Page | Download host |
|---|---|
| /jaiho-spin/ | rummyzip9.com (same link as /rummy-zip/) |
| /spin-lucky/ | mahagames-a.com (same link as /maha-games/) |
| /top-rummy/ | spinrummy.now (same link as /spin-rummy/) |
| /ind-rummy/ | slots-win.com |
| /jaiho-rummy/ | jaihoclud.com (misspelling) |
| /yono-games/ | youonogamelotto.com |
| /yono-vip/ | uonovipfast.com |
| /spin-crush/ | bsiusagakaao.2sosbfgsnaosle02.com |
| /share-slots/ | share377.com |

These are the most acute user-harm issue: a page that says "Jaiho Spin" sends the user to a Rummy Zip referral URL.

---

## 4. Site-level trust pages

| Page | Present | Finding |
|---|---|---|
| About | Yes | Clear independence statement and a described draft → review → published process. No named editor/owner, no team. Claims published pages contain "evidence-based content"; most pages' evidence is a single search note. |
| Contact / Support | Yes (/support/) | Gmail address only; no operator name or address. |
| Disclaimer | Yes | **Inaccurate**: says a "verified" download "links to an external source we checked on a specific date" and that the site is not affiliated with any app developer. No affiliate/referral disclosure. |
| FAQ | Yes | **Inaccurate**: "We only mark a download as 'verified' after independently checking that it leads to … the developer's own site or an official app store listing … We never link to generic APK mirror sites." Contradicted by every app page. This text is also emitted as FAQPage schema. |
| Terms | Yes | "Listing does not imply … partnership or affiliation" — conflicts with referral codes. |
| Privacy | Yes | Accurate and candid (discloses GTM). Hosting provider still "to be updated". |
| Editorial policy | Partial | Inside About/FAQ; no standalone page, no corrections log. |
| Authorship | Weak | All posts by "YONO JEETO editorial team" (Organization). No named person, credentials or reviewer. |
| Referral / affiliate disclosure | **Absent** | Nowhere on the site. |
| Responsible gaming | **Absent** | No 18+ notice, no helpline, no responsible-play page. |
| Legality messaging | **Outdated** | Disclaimer, Terms, FAQ and the "What are Yono games" post all say real-money legality "varies by state and by game type (skill vs chance)". |

**India — Promotion and Regulation of Online Gaming Act, 2025.** The site's own /jeet-spin/ page summarizes legal commentary that the Act (Act No. 32 of 2025, assent 22 Aug 2025) prohibits offering online money games, whether skill- or chance-based, and bars banks from facilitating related payments. Legal commentary also describes a prohibition on advertising or promoting online money games. This audit has not verified the Act's commencement or enforcement status, and this is not legal advice. Even so: the site sends Indian users, via referral codes, to operators whose own marketing (as quoted on these pages) advertises deposits, bonuses and UPI withdrawals. That conflicts with Google's gambling-content expectations for India and with the Act as summarized. **The site promotes real-money games in practice, even though its text is cautious.** The owner should get legal advice before keeping any referral links. Separately, Google Search treats this as YMYL content with heightened scrutiny.

---

## 5. Blog

| Post | Index | Words | Assessment | Class |
|---|---|---|---|---|
| /blog/spot-a-fake-game-app-website/ | yes | 969 | Strong, specific, original. Its advice cuts against the site's own app pages: sign #1 is a reused template, and other signs cover unverifiable claims and referral funnels. | Retain |
| /blog/android-installation-blocked/ | yes | 592 | Helpful, safety-first, non-commercial; earns impressions. | Retain |
| /blog/verify-apk-download-source/ | yes | 540 | Helpful; top post by impressions. The site's own Download links fail its checklist. | Retain |
| /blog/what-are-yono-games/ | yes | 617 | Good category explainer; legality bullet is outdated. | Correct |
| /blog/teen-patti-rules/ | yes | 475 | Generic rules explainer with betting terms, no legality/18+ note; thin compared with competing pages. | Improve |
| 8 draft posts (permissions, link-not-working, bingo-vs-slots, check-apk-version, compare, rummy variants, alternatives, rummy-vs-777) | noindex, nofollow | 109–128 | Placeholder stubs ("Draft editorial assignment"). Already kept out of the sitemap and /blog/, so there's no current penalty risk. Don't ship them as built pages until they're written. | Noindex-candidate (already noindex) |

Blog intent is informational and safety-oriented, which is the healthiest part of the site. It is too small (5 published posts) to offset 58 thin-affiliate app pages.

---

## 6. Classification summary (`content-audit.csv`)

| Classification | App | Other |
|---|---|---|
| Retain | 3 (/jeet-spin/, /win-rummy/, /123-rummy/) | /blog/, /privacy-policy/, 3 blog posts, 6 redirect stubs |
| Improve | 41 | /support/, /blog/teen-patti-rules/ |
| Consolidate | 5 (/spin-101/, /spin-gold/, /spin-winner/, /hindi777/, /jaiho-777/) | — |
| Correct | 8 (download domain mismatch: /jaiho-spin/, /top-rummy/, /ind-rummy/, /jaiho-rummy/, /yono-games/, /yono-vip/, /spin-crush/, /share-slots/) | /, /about/, /disclaimer/, /terms/, /faq/, /blog/what-are-yono-games/ |
| Noindex-candidate | 1 (/spin-lucky/) | 8 draft blog stubs (already noindex) |

Notes:
- "Retain" app pages still need the site-wide fixes (disclosure, `rel`, labels, legality).
- Redirect stubs (/bet-213/, /777game/, /rummy77/, /ind-bingo/, /yes-spin/, /yn-777/) are noindexed meta-refresh pages pointing to `/`. Google treats a redirect to the home page as a soft 404. Prefer a 301 to a relevant page or a 410 in Nginx. /bet-213/ was the top click page in the 2026-10-23 → 11-19 GSC window (9 clicks).
- /spin-lucky/ is the only app page I'd call a noindex candidate. Its own research says the app isn't available anywhere, it has no verifiable facts, it's the most duplicated page in the set, and its Download button goes to another brand.

---

## 7. Top fixes, ranked by impact

1. **Disclose and qualify every referral link.** Add a clear affiliate/referral disclosure near every Download CTA, on the home grid, and on a site-wide "How we make money" / disclosure page. Add `rel="sponsored nofollow noopener"` in `DownloadCTA.astro`. Rewrite the Disclaimer and Terms "not affiliated" wording to match. This is the single largest thin-affiliation signal. Better still, if legal advice says referral links to real-money operators can't be kept under the 2025 Act, remove them and run the site as a pure informational/safety directory.
2. **Stop the contradictory trust labels.** Change "authorized source" and "Download status: verified" (CTA caption, facts table, registry `sourceType`/`status`) to something accurate, such as "Owner-supplied link, not verified". Correct the FAQ answer and FAQPage schema that say downloads are verified against official sources. Right now the site misstates its own verification on all 58 pages.
3. **Fix the 9 download-domain mismatches** (table in §3). Each sends users to a different brand's referral URL. Remove the CTA or replace it with the correct link.
4. **Add current legality and responsible-gaming messaging site-wide.** Add a notice on every app page and on home based on the 2025 Act, plus 18+ and responsible-play guidance. Update the outdated "varies by state / skill vs chance" text in Disclaimer, Terms, FAQ and /blog/what-are-yono-games/.
5. **Cut template mass and raise evidence density.** Move the shared category explainers ("how spin-style apps work", rummy basics), the universal download FAQ and the system-requirements boilerplate into one or two hub guides, and link to them. Consolidate the Spin cluster. Noindex /spin-lucky/, and noindex any page that can't gain sourced, app-specific facts (developer, store listing URL, version, permissions) following the /jeet-spin/ and /win-rummy/ model. Reconcile the registry `content.status` (54 live pages still `draft`) with what is actually indexed. Add a named editor/reviewer to About and the posts.
