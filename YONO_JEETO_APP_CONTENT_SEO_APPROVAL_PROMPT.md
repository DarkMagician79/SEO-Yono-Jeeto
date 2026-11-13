# YONO JEETO — Application Content Redesign, SEO Approval & Sitemap Readiness

You are working inside my existing **YONO JEETO** Astro project. This is an implementation request, not a planning exercise. Read `CLAUDE.md`, the existing content schemas, `src/content/apps/`, app layouts, SEO components, existing research reports, and deployment documentation first. Do not rebuild the architecture or start a new project.

## Goal

Revise all 60 application detail pages to resemble the **depth and usability** of the two-column example I provided: a meaningful About section, evidence-based features, installation/download information, application facts, updates when documented, FAQs, and related content. Make the text genuinely original to each app, not a name-swapped template. The **download links are still pending**; that alone must not automatically disqualify a useful informational article from being published and included in the sitemap. However, never automatically publish a page that lacks sufficient unique, supportable information.

## 1 — Preserve the production project

- Preserve Astro static output, TypeScript, Tailwind CSS, the deployed site architecture, all 60 root-level app routes, five existing blog articles, design tokens, search, category filtering, grid/list toggle, and source images.
- Production URL: `https://yonojeetogame.com/`.
- Repo: `https://github.com/DarkMagician79/SEO-Yono-Jeeto.git`; branch `main`.
- Local development in VS Code; server checkout `/www/yonojeeto-source`; aaPanel live root `/www/wwwroot/yonojeetogame.com/`.
- Do not push, pull to the server, or deploy without explicit approval. Do not change approved logos.

## 2 — Layout and visual hierarchy

Implement one flexible, semantic page layout, **not one repeated article**:

- Top: breadcrumb, actual approved application logo, H1 using the app's real name, brief useful introduction, category if known, and a clear download status/button.
- Desktop at 1024px+: balanced two-column content area with readable line lengths and proper spacing. The reference image is a *layout inspiration*, not copy to reuse.
- Mobile: collapse to a single column with no horizontal overflow; place essentials (identity, short summary, download status) first; use accessible accordions only for genuinely useful supplementary detail.
- Left column candidate sections: `About [App]`, app-specific gameplay/features, safety/source notes, verified system requirements or compatibility (only if supported).
- Right column candidate sections: `Download & Installation`, `Account or Registration` (only when verified), `Latest Updates` (only when documented), app-specific FAQs, related apps/blog articles.
- Adapt or omit sections per app. Do **not** fill missing facts with invented facts, generic padding, fake version updates, or claims common to other apps.
- Preserve the existing directory homepage, two-column mobile app grid, list toggle, and download controls.

## 3 — Unique writing for every application

For each of the 60 records:

1. Review its existing researched source references and evidence. Preserve meaningful research work.
2. Identify the real user intent behind its exact application name and any known variant spellings.
3. Write a distinct, plain-English lead paragraph answering what is actually known about that app or listing.
4. Provide independently supportable descriptions of categories, observed interface/screens, game types, user journey, availability, and differences from similarly named apps **only when grounded in evidence**.
5. Address unanswered questions transparently in a short, helpful verification/source note, not in the SEO title or the opening line unless the warning is materially central to the page.
6. Do not claim an app is secure, legitimate, regulated, popular, trustworthy, profitable, guaranteed, updated, available to download, or officially affiliated unless substantiated.
7. No unverified bonus amounts, welcome cash, withdrawal minimums, winnings, percentages, star ratings, downloads, support hours, Android requirements, account procedures, or new-version claims.
8. Never copy a competitor's prose or present anonymous white-label screenshots as proof of a specific app's identity.
9. Avoid generic phrases repeated across all pages; actively audit near-duplicate paragraphs, not only exact-text duplicates.
10. Link to genuinely relevant supporting blog posts and related apps, without forcing links solely for SEO.

**Important:** A page about an app with unclear provenance can be a useful, original *informational investigation*, but it must not pretend to be an official app download guide. Mark what is confirmed, observed, reported, and unknown in natural language.

## 4 — Download links are pending

- Keep the existing centralized spreadsheet import and download-link status logic.
- All cards and individual app pages must show the Download CTA area.
- When there is no independently checked download destination, use `Download Link Pending` or `Official Download Not Confirmed`; it must be visibly disabled, not an empty or fabricated link.
- Do not instruct users to bypass Play Protect or disable security protections. Do not link to suspicious APK mirrors.
- When owner-provided URLs arrive, validate their actual destination and evidence separately, then update status.
- **Download status and editorial publication/indexability are separate fields.** Do not require `downloadStatus === verified` to publish an otherwise high-quality, evidence-based informational page.

## 5 — SEO metadata and on-page structure

- Primary target on app page: exact application name, e.g. `Rummy 91` or `ABC Rummy`; homepage targets `Yono Games`.
- Rewrite unique `seoTitle`, `seoDescription`, H1, and opening lead for **every** application, based on each page's true content.
- Titles: descriptive and keyword-first, approximately 45–65 characters where natural; no rigid limit, no sensationalism.
- Meta descriptions: concise and specific, approximately 130–160 characters where natural; no fabricated benefits, ratings, bonuses, APK availability, or earnings.
- Do not lead with `Identity Not Yet Verified`, `Sources Disagree`, etc. unless the entire article is specifically a safety warning. Put nuanced provenance information where it helps the reader, without hiding critical risks.
- Suggested *style*, not reusable wording:
  - `Rummy 91 – App Guide, Features & Download Info | YONO JEETO`
  - `Explore the Rummy 91 listing, available game information, installation guidance, download status, and helpful FAQs.`
  - `ABC Rummy – App Overview & Download Information | YONO JEETO`
- Never promise `APK Download` or `Latest Version` unless a real, verified source exists.
- Exactly one meaningful H1; semantic H2/H3 structure; no keyword stuffing, mass spun titles, or false freshness dates.
- Self-referencing absolute canonical URL for each approved page; distinct OG/Twitter title/description/image when useful; correct `<html lang>`; descriptive alt text.
- Retain meaningful source attribution and transparent editorial methodology.

## 6 — Structured data: truthful and conservative

- Use `WebPage` and `BreadcrumbList` for normal app information pages; `CollectionPage`/`ItemList` for valid listings; `BlogPosting` for individual articles; `Organization` / `WebSite` only where accurate.
- Add `SoftwareApplication`/`MobileApplication` only when the actual application identity and properties can be supported, and only include properties that match visible page content.
- Never fabricate ratings, reviews, price, publisher, download URL, app version, platform, availability, aggregate rating, or `Offer` data. Do not force rich-result eligibility by inventing required fields.
- FAQs can be visible and helpful, but do not promise FAQ rich results.
- Validate generated JSON-LD and cross-check every property against page content and supporting evidence.

## 7 — Publishing, noindex, and Google Search Console

Rework the publication decision so **download links do not control indexing**. Keep a separate editorial status and download status.

- Candidate editorial states: `draft`, `review`, `approved`, `published`.
- To recommend `approved`/`published`, an app page must have substantial, distinct, accurate, genuinely useful content; meaningful source provenance; no unsupported commercial promises; functioning layout; valid metadata/schema; and human editorial approval.
- A page may qualify as an informational resource even if its download URL is pending and its publisher could not be established, **provided that its actual reporting is sufficiently original, supported, clear, and not misleading**.
- Do not mark all 60 pages published just because a user wants the sitemap populated. Produce a per-app eligibility report with `eligible`, `needs editorial review`, or `not ready`, with explicit reasons.
- Stage proposed indexability changes for owner approval. Only remove `noindex` from individually approved pages. Keep weak/unsubstantiated pages `noindex` and out of sitemap.
- Ensure approved/indexable pages are served with `200`, self-canonical, no `noindex` in meta tags or X-Robots-Tag, and no accidental `robots.txt` blocking.
- Include only preferred canonical, approved/indexable URLs in sitemap output. Preserve valid `sitemap-index.xml` and reference it in `robots.txt`.
- Confirm `https://yonojeetogame.com/sitemap-index.xml` is the intended GSC submission URL once deployed. Sitemap submission does not guarantee indexing.
- Never change dates to imply artificial freshness or fabricate `lastmod` updates.

## 8 — Blog and internal linking

- Preserve the five published blog articles and the `/blog/` index.
- Connect relevant app pages to topical articles and vice versa, only where the links are useful.
- Identify additional supporting informational keywords without publishing redundant spun content or cannibalizing an app page.
- Keep publication and indexability gates for blog articles separate from downloads.

## 9 — CWV, accessibility, and responsive QA

- Preserve original source assets; use WebP derivative files and responsive dimensions/sizes/srcset as appropriate. Avoid transforming SVG into WebP without reason.
- Ensure no image stretching, responsive overflow, CLS from missing image dimensions, or excessive JavaScript.
- Test at 320, 360, 390, 430, 768, 1024, and 1440px; verify desktop two-column page layout and mobile single-column layout.
- Test keyboard navigation, accordions, real download button disabled/enabled states, internal links, semantic landmarks, and accessible labeling.
- Test real-browser interactions when available. Distinguish actual Lighthouse field/lab results from source-code estimates.

## 10 — Implementation workflow and approval checkpoint

1. First, implement and render **three representative examples**: `Rummy 91`, `ABC Rummy`, and `Yono 777`, using the new layout and genuine app-specific content. Include before/after metadata and screenshots where browser tooling exists.
2. Report evidence gaps and show precisely which factual claims were retained, amended, or removed.
3. Ask me for design/editorial approval before propagating the new editorial style to all 60 pages. Do not publish pages during this first review stage.
4. After approval, apply the unique-content and metadata improvements across all 60 independently, not by paragraph substitution.
5. Generate a publication-readiness report listing every app, proposed title/description, indexed/noindex decision, cited evidence, and download status.
6. Run `npm run check`, `npm run validate:content`, `npm run build`, and `node scripts/audit-routes.mjs --report`. Fix all failures.
7. Confirm `dist/` output has the correct sitemap, canonical tags, noindex behavior, 404, and all routes.
8. Stop before Git push or aaPanel deployment; give the exact changes, tests, and approval requests.

## 11 — Deliverables

- Updated app detail layout/components and styling.
- Three approved-style sample pages ready for owner review, then all 60 pages after sign-off.
- Unique per-page metadata and publication decisions.
- `reports/app-page-content-review.md` with before/after examples and editorial evidence.
- `reports/indexability-sitemap-readiness.md` with approved vs excluded URLs.
- No fabricated download URLs, facts, or unsupported rich results.

**Start with the first three pages, show me the visual and SEO changes, and pause for approval before modifying the other 57 or changing their indexability.**
