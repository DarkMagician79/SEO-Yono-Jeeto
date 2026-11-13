# Indexability & sitemap readiness — full 60-app report

Prepared 2026-11-14. Supersedes the pilot-only version of this report. Covers all 60 app pages after the full content-structure rollout described in `reports/app-page-content-review.md`.

## Current state

All 60 app pages remain `status: review` → served `noindex, nofollow`, excluded from `sitemap-index.xml`. Confirmed via `node scripts/audit-routes.mjs --report`: 0 draft/review routes leaked into the sitemap, 0 robots-meta mismatches, all 82 built pages serve `200` with a self-referencing canonical.

| Category | Apps | Status | Indexable | In sitemap |
|---|---|---|---|---|
| Rummy | 22 | review | No | No |
| Slots | 18 | review | No | No |
| Spin | 8 | review | No | No |
| Teen Patti | 4 | review | No | No |
| Arcade | 4 | review | No | No |
| Bingo | 2 | review | No | No |
| Ludo | 1 | review | No | No |
| Other | 1 | review | No | No |
| **Total** | **60** | | | |

Full per-app list with slug and status is reproducible via `node -e` against `src/content/apps/*.md`, or see `reports/verification-report.md` (regenerate with `npm run reports:generate` for a fresh per-app table if needed — that script wasn't re-run in this session since the identity/download facts it reports on are unchanged).

## Why none of the 60 move to `published` in this pass

This directory's publication gate (per both the master brief and the owner's approval brief) requires, to recommend `published`/indexable: substantial, distinct, accurate, genuinely useful content; meaningful source provenance; no unsupported commercial promises; functioning layout; valid metadata/schema; and explicit human editorial sign-off. All 60 pages now clear the content-quality half of that bar — each has distinct, evidence-based writing, accurate category-level game information, condensed safety findings, and working two-column layout/schema. **None clears the provenance half**: independent research (performed 2026-11-13, preserved verbatim in each file's `researchRefs`/`safetyNotes`) did not find a single, independently checkable developer or official source for any of the 60 apps behind this directory's logos. That fact is unchanged by this session's editorial restructuring — restructuring how the findings are presented doesn't change what was found.

This is a deliberate, conservative default, not an oversight: the owner's own instructions for this pass say "Do not make unsupported pages indexable merely to increase the page count" and "evaluate each page individually," and the project's master brief says the same ("Do not mark all 60 pages published just because a user wants the sitemap populated"). Auto-flipping all 60 to `published` in this pass — even though the content is now good enough to likely qualify as honest "informational investigation" pages under the brief's own carve-out (a page can be published without a confirmed identity "provided its actual reporting is sufficiently original, supported, clear, and not misleading") — would substitute this session's judgment for the explicit case-by-case review the owner asked to keep separate from the content-quality work.

## What an individual publish decision would look like, if the owner wants to proceed per-app

Since download status and editorial/indexability status are already independent fields in the schema, promoting any specific app to `published` requires only:
1. Change `status: review` → `status: published` in that app's `.md` file.
2. Confirm the `reviewerNote` reflects an actual editorial sign-off decision (not just "research was performed" — that's already true for all 60).
3. Rebuild — `astro.config.mjs`'s sitemap filter and the `noindex` meta logic in `AppLayout.astro` both key off `status` directly, so no other code change is needed; the page becomes indexable and sitemap-listed automatically.

Given all 60 are in materially the same position (good content, no verified publisher), there's no principled basis in this session to recommend publishing some of the 60 over others without the owner weighing in on the specific tolerance for publishing unconfirmed-identity "investigation guide" pages at all. The two pages with materially serious safety findings (Yono Games, Spin 777 — see `reports/app-page-content-review.md`) are arguably the *strongest* candidates for publishing specifically *because* warning real searchers away from a fraud pattern or a Play-Protect-bypass instruction is itself a public service, independent of whether the underlying app's identity is confirmed — but that's exactly the kind of judgment call this report is flagging for the owner rather than making unilaterally.

## Scope note

`reports/verification-report.md` (generated 2026-11-13, before this session's content/layout work) still describes the pre-rollout state and will read as stale on specifics like "no unique editorial content" — the facts it reports (0/60 published, 0/60 download-verified) are still accurate; re-run `npm run reports:generate` if a fully refreshed version is needed.
