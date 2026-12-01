# 12 — Implementation changelog (2026-12-01)

Rollback point: git tag `pre-seo-recovery-2026-12-01` (= `06752e9`, the version live since 2026-11-23).

| File | Change | Why |
|---|---|---|
| `src/components/DownloadCTA.astro` | `rel="sponsored nofollow noopener noreferrer"` on every Download link. The detail-page source line now reads "Referral link to {host}, supplied to this directory and not independently verified. Disclosure" (was "Source: {host} (authorized source)"). Removed the unused `sourceType` destructure. | Google link-spam policy; removes a false trust label |
| `src/layouts/AppLayout.astro` | Quick fact "Download status: verified" → "Download link: Referral link (destination not independently verified)" / "Pending" / "Unavailable" | Removes a false trust label |
| `src/pages/faq.astro` | "How do you verify a download link?" answer rewritten truthfully (also feeds the FAQPage schema). The legality answer now reflects the Online Gaming Act 2025 and says 18+. | Corrects inaccurate claims |
| `src/pages/disclaimer.astro` | "No download hosting" paragraph corrected, with a link to the disclosure. Legality paragraph updated. lastUpdated → 1 December 2026 | Corrects inaccurate claims |
| `src/pages/terms.astro` | Legality paragraph updated; lastUpdated → 1 December 2026 | Outdated law |
| `src/pages/referral-disclosure.astro` | **New page** `/referral-disclosure/` (in sitemap, indexable) | Disclosure |
| `src/components/Footer.astro` | "Referral disclosure" link in Policies; the footer blurb notes referral links and 18+ | Site-wide disclosure |
| `src/components/AppDirectory.astro` | One-line referral note with a link under the directory heading (homepage) | Disclosure where 57 links sit |
| `scripts/check-referral-links.mjs` | **New** build guard: fails the build if any referral link lacks `sponsored` or the disclosure page is missing | Regression safeguard |
| `package.json` | `build` now runs the guard. New `seo:recovery:pull` script | Safeguard + monitoring |
| `deploy/nginx-yonojeetogame.conf` | Added the www → apex 301 block | Duplicate host |
| `scripts/search-console-report.mjs` | Sign-in scope adds `analytics.readonly` (for GA4 reads) | Investigation access |
| `.gitignore` | Ignores `seo-recovery/data/` and `.playwright-mcp/` | Keeps raw GSC/GA4 data out of git |
| `seo-recovery/**` | Investigation reports, CSVs, scripts | Deliverables |

**Not changed (owner decision, 2026-12-01):** the 9 Download buttons that lead to a different brand's domain.

**Not done here (server-side, owner applies in aaPanel):** the Nginx 301s for the deleted slugs, www→apex, security headers, the default-server/IP host, and the production deploy itself.
