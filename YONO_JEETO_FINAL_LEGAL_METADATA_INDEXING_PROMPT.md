# YONO JEETO — FINAL LEGAL NOTICE, SITE-WIDE METADATA & INDEXING CORRECTION

**For Claude Code — implement in the existing Astro project.**

I am the project owner and a lawyer. **I have personally reviewed the legal documents used on this website.** The current legal-page banner claiming the documents are drafts and *have not been reviewed by a lawyer* is factually inaccurate and must be corrected. Also, **the metadata-character-count problem is site-wide, not limited to Bet 213 Slots.** I want an exhaustive audit and correction across every page.

These are corrections to the existing project, not a request to rebuild it.

## 1. Preserve the existing project

- Keep Astro, TypeScript, Tailwind CSS, Content Collections, the established brand design, the 60 app routes, blog, app logos, mobile grid/list functionality, download-link importer, and GitHub → aaPanel workflow.
- Production domain: `https://yonojeetogame.com/`.
- GitHub repo: `https://github.com/DarkMagician79/SEO-Yono-Jeeto.git` (branch `main`).
- Server source checkout: `/www/yonojeeto-source`; live Nginx document root: `/www/wwwroot/yonojeetogame.com/`.
- Do not commit, push, run server commands, or deploy until I approve.

## 2. Correct the inaccurate legal-document banner

Find the notice reading, or substantially equivalent to:

> Draft legal document. This is a template appropriate for an informational directory site. It has not been reviewed by a lawyer and should receive jurisdiction-specific legal review before launch.

Remove the inaccurate draft/unreviewed warning from the live legal-page UI and from any component, data file, or footer that reproduces it. I am the lawyer who reviewed the legal documents.

- Preserve the actual lawyer-reviewed Privacy Policy, Terms, Disclaimer, and other legal-page text; do not silently rewrite their clauses, invent certifications, infer a jurisdiction, attach an attorney name, or claim approval from an external law firm.
- If the site has an explicit per-document review status, ensure it reflects my stated review of the existing documents, but do **not** invent review dates or claim that later changes have already been reviewed.
- Do not replace this with another unnecessary legal warning, and do not introduce a new legal-review blocker.
- After the edit, search the entire project and built HTML for `Draft legal document`, `not been reviewed by a lawyer`, and equivalent stale phrases. Report any remaining matches.

## 3. Audit metadata on **every page**, not one example

Audit the homepage, **all 60 application pages**, all published blog posts, the blog index, About, Contact/Support, FAQ, legal pages, and any other public/indexable route. Also inspect currently generated review/draft routes separately so that future publication won't expose poor metadata.

For every page, inspect its generated HTML and its source data, not just the frontmatter. Verify:

- One distinct, descriptive `<title>`; target **approximately 50–60 characters** where natural.
- One distinct meta description; target **approximately 140–160 characters** where natural.
- Page-specific primary search intent and natural inclusion of the main topic/app name.
- Exactly one meaningful H1; logical H2/H3 hierarchy.
- A correct absolute self-referencing canonical (where the route is canonical).
- Matching Open Graph/Twitter metadata, image URL when supported, and `<html lang>`.
- Valid, appropriate JSON-LD without fabricated versions, prices, ratings, download counts, bonus amounts, developers, or reviews.
- No duplicated meta titles or descriptions across different app pages; no repeated fill-in-the-name descriptions.
- No false claim that a pending download link is available.

**Important:** These title and description counts are editorial targets, not Google-imposed hard limits. Do not pad, keyword-stuff, cut words awkwardly, or make deceptive statements to hit an exact number. If an unusually short proper name or particular legal heading warrants an exception, keep the stronger, more accurate copy and list the exception in the report. Avoid titles above ~65 characters or descriptions that are too short (e.g. the 109-character Bet 213 example) when a better natural version is possible. Count final rendered, decoded text, including the `| YONO JEETO` branding where shown.

Create per-app **unique** titles and descriptions aligned to actual visible page content. The site is an informational Yono Games directory, not an investigation-report website. Lead with the app name and user benefit (overview, gameplay information, installation guidance, download status), not `identity unverified`, `sources disagree`, or DNS investigation findings. Preserve material safety findings in the appropriate content sections and never imply unverified app-specific claims as facts.

Example direction (illustrative only — adapt based on the actual page):

- Title: `Bet 213 Slots – Game Guide & Download Info | YONO JEETO`
- Description: `Explore Bet 213 Slots with an overview of slot gameplay, useful game terms, Android installation guidance, and current download availability on YONO JEETO.`

Do not simply apply one rigid title or description formula to 60 app names. Blog titles should reflect each article's actual query and substance. Legal titles should accurately name the legal document.

## 4. Publication, robots directives, and sitemap

I want the **editorially approved, useful informational pages** prepared for `index, follow` and inclusion in Google Search Console's XML sitemap **even though their download links are still pending**.

- Treat **download URL status**, **app/source verification**, **editorial approval**, and **indexing status** as independent properties.
- A pending download URL, by itself, is **not** a reason to add `noindex`.
- Correct pages individually so they are factually accurate, helpful, original, and do not imply a verified publisher or actual download where none is established.
- Do not bulk-publish misleading, unsupported, placeholder, or thin pages merely to reach 60 indexable URLs. Report any page that cannot meet the quality bar, with a specific blocker and suggested edit.
- For pages I have approved for publication, remove `noindex`/`nofollow` from the final HTML (explicit `index, follow` is fine but not required), include their canonical URLs in the generated sitemap, and ensure robots.txt does not prevent crawling.
- Keep genuinely unfinished drafts/staging routes excluded from indexing/sitemaps. Don't automatically publish unpublished blog drafts.
- Verify `https://yonojeetogame.com/sitemap-index.xml`, sitemap children, and robots.txt reference the real production domain without duplicates or stale example URLs.
- Do not state that Google has *indexed* pages merely because they are indexable or listed in a sitemap. Indexing is Google's decision.

## 5. Download links remain pending

- Keep the `Download Link Pending` button/status on the directory cards and individual app pages until I supply the verified URLs.
- Do not fabricate URLs or redirect downloads to unrelated APK sites.
- Preserve the workbook import/validation workflow for when I supply the download links.
- The pending state must not trigger blanket `noindex` on otherwise publishable informational pages.

## 6. Add a permanent site-wide metadata quality gate

Create or update a script such as `scripts/audit-metadata.mjs` and an npm command such as `npm run seo:audit` that inspects the **built HTML** for every generated public route. It must output a table/CSV/Markdown report containing:

`URL | Page type | Primary keyword | Title | Title characters | Description | Description characters | Canonical | Robots | In sitemap? | Duplicate? | Issues | Recommendation`

Report counts for:

- Total pages audited, by page type.
- Titles in/out of target range, descriptions in/out of target range.
- Duplicate or missing titles/descriptions.
- Non-canonical, malformed, missing, or incorrect canonical URLs.
- Indexable pages unexpectedly excluded from sitemap and noindex pages unexpectedly included.
- Missing or invalid structured data and unresolved blocking issues.

Do not make a single-char deviation fail the build: make meaningful failures (missing/duplicate metadata, broken canonical, robots/sitemap mismatch) blocking, and target-length issues editorial warnings unless text is clearly inadequate. Avoid adding dependencies unnecessarily; reuse existing validation tooling where sensible.

Generate `reports/sitewide-metadata-audit.md` and, if practical, `reports/sitewide-metadata-audit.csv` with before/after character counts and individual app URLs, including Bet 213 Slots. Include a clearly separated legal-banner correction check.

## 7. QA, change controls, and delivery

1. Read the root `CLAUDE.md` and existing implementation notes first.
2. Identify where legal notices, SEO fields, robots status, and sitemap filters are controlled.
3. Make targeted changes in existing source files (not manual edits to generated `dist/`).
4. Run `npm run check`, `npm run validate:content`, `npm run build`, `node scripts/audit-routes.mjs --report`, and the new metadata audit.
5. Visually check a representative sample of homepage, 3 app pages, blog, and legal page at desktop and mobile widths if browser automation is available; otherwise report that limitation honestly.
6. Ensure CSS is loaded in the final built pages and search/filter/grid-list interactions remain functional.
7. Provide a concise completion report: legal banner removed; metadata audit totals; every title/description outside recommended ranges; index/follow and sitemap totals; blockers and any intentional exceptions; files changed and test results.
8. **Do not push to GitHub or deploy to aaPanel without my explicit approval.**

**Final goal:** a professionally written YONO JEETO informational directory with accurate, distinct, keyword-focused metadata **across the whole website**, correct legal-page status reflecting my own lawyer review, pending download links, and a trustworthy, validated `index, follow`/sitemap publication workflow.
