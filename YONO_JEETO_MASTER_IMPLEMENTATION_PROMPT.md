# YONO JEETO — MASTER IMPLEMENTATION PROMPT FOR CLAUDE CODE

**Project:** YONO JEETO / Yono Games informational application directory  
**Production domain:** `https://yonojeetogame.com/` (do not assume DNS or hosting is configured)  
**Owner's primary topic:** `Yono Games`  
**Tech stack:** Astro (current stable), TypeScript strict, Tailwind CSS v4, content collections, static output, Cloudflare Pages  
**Date:** 2026-11-13  
**Scope:** Implement the website in the existing VS Code workspace. Do not stop at a mockup.

## ROLE, WORKING STYLE, AND NON-NEGOTIABLE RULES

Act as a senior full-stack/frontend architect, technical SEO engineer, performance engineer, accessibility specialist, and careful editorial systems developer. Work directly in this repository. Write actual files, run commands, test the build, and fix errors. Do not merely explain how to build it. Before any destructive operation, inspect the existing files and protect the original logos and workbook. Work in phases, but proceed through implementation without requiring repetitive approvals; surface missing inputs in reports rather than inventing them.

**Hard requirements:**
1. Build a mobile-first, distinctive, premium directory website, with ivory `#F7F5EF`, deep emerald `#10452E`, and restrained gold `#D6AC62`; no clone of a competitor.
2. Every **distinct** platform in the supplied logo folder must have its own dedicated root-level URL such as `/101z/`, with **View Details** and **Download** actions in cards and a download CTA on its detail page.
3. On narrow mobile screens, grid mode must show **exactly two cards per row** (including 320–390px where feasible); also provide a functioning **list view**. Grid/list choice, search, filters, and sorting must remain usable together. Grid extends to 3, 4, or 5 columns at larger breakpoints.
4. **No mass-templated editorial copy.** Reuse layout components, not substantive descriptions. Every application must have its own researched, verified, genuinely useful, non-duplicate facts, angle, FAQs and metadata before being made indexable. Do not replace words in generic paragraphs to feign uniqueness.
5. The existing application logos are the source of truth for imagery. Preserve originals; normalize filenames in a separate destination; produce responsive **WebP** derivatives without upscaling or removing intended transparency. SVG remains SVG for logos/icons when applicable.
6. Implement conventional SEO, helpful answer-oriented writing (AEO), and AI-readable, evidence-grounded content (GEO) without promising AI rankings. `llms.txt` is optional discovery documentation, **not** a Google ranking factor.
7. Build a real `/blog/` listing and `/blog/[slug]/` article architecture, with unique metadata and article-specific content, for future supporting-keyword targeting.
8. Do **not** invent APK URLs, app versions, developers, app prices, download counts, installation stats, ratings, reviews, release dates, bonuses, offer terms, country availability, app permissions, or regulatory status. All external downloads must be verified and identified; do not auto-download APKs.
9. Do not claim all 60 pages are researched and production-ready merely because routes were generated. Track separate **route coverage**, **content verification**, **download verification**, and **indexability readiness**.
10. Produce working code, tests, concise documentation, and a final QA/remaining-work report.

## 0. DISCOVER THE WORKSPACE FIRST

Use the current VS Code workspace root (`Yono-Jetto` or equivalent). Inventory files recursively without deleting or overwriting them. Look for:

- Image source folder, visibly named `WEBP YONO LOGO` (space/case may vary). Contains mostly `.webp` plus some `.png` and possibly oddly named/historical duplicate files.
- Keyword workbook `Yono_Jeeto_Keyword_Map_2026.xlsx`. Search the workspace root and relevant subfolders; if missing, proceed with a clearly marked provisional registry and report the exact missing file.
- Existing HTML/CSS/JS prototype (if copied in) as a **visual/behavioral reference only**. Rebuild production pages as Astro instead of embedding prototype HTML with SEO-critical content client-side.
- Existing local `CLAUDE.md`, README, and configuration; preserve relevant instructions unless they conflict with this brief.

The provided workbook was prepared as a **keyword hypothesis/intent map**, not a verified volume report. It has worksheets `App Keyword Map`, `Blog Opportunities`, and `Method & Verification`; the app sheet includes app name, slug, category, brand keyword, app/download/APK candidate keywords, troubleshooting intent, editorial angle, priority, and identity status. Read all workbook columns before mapping, using an appropriate local XLSX reader. Keep notes when data disagrees with images; do not silently overwrite the source workbook.

Generate `reports/source-inventory.md` with file counts, source-to-slug mapping, duplicate/ambiguous candidates, missing logos, unsupported formats, and detected workbook metadata. Count actual files; **do not assume there are precisely 60 distinct apps**.

## 1. PROJECT BOOTSTRAP AND STACK

Use current stable Astro and official documented integrations compatible with versions installed. Require Node LTS, strict TypeScript, Tailwind CSS **v4 via Vite** (not legacy `@astrojs/tailwind`), and `@astrojs/sitemap`. Output static HTML by default. Do **not** add React, a database, authentication, SSR, or a heavy state framework for basic directory interactions. Use native `<details>` or accessible lightweight JavaScript for FAQs and mobile menu. Use Astro Content Collections with appropriate `content.config.ts` schemas.

If a project already exists, evolve it safely rather than nesting another app; otherwise initialize one at the root and preserve `WEBP YONO LOGO` and the keyword workbook. Set up:

- TypeScript strict checks and `astro check`.
- Formatting and lint scripts, or equivalent consistent tooling.
- Build commands: `npm run dev`, `npm run build`, `npm run preview`, `npm run check` and `npm run test` if tests are added.
- Git ignore for dependencies/build outputs; never commit secrets or unknown APK files.
- Configuration including production site URL `https://yonojeetogame.com/`, sensible trailing slash policy, and sitemap integration.
- Cloudflare Pages deployment notes: static build command `npm run build`, output `dist`. No Cloudflare SSR adapter for a fully static site.

Use semantic HTML. Ensure core directory links and article text appear in pre-rendered HTML without requiring JavaScript for Google and users.

## 2. BRAND AND VISUAL DIRECTION

Build an original design informed by a clean mobile-first game directory (the user supplied screenshots and reference sites); do not copy exact competitor composition, images, logos, code, text, or trade dress.

Design tokens:
- `--green-900: #10452E`
- `--green-700: #176347`
- `--gold: #D6AC62`
- `--ivory: #F7F5EF`
- `--surface: #FFFFFF`
- `--ink: #173E2D`
- muted borders and accessible secondary text

Visual principles: editorial clarity, restrained 2.5D aesthetic from the authentic app logos, abundant whitespace, soft cards, consistent corner radius, no excessive glow/coins/slot-machine hero artwork, no distracting motion, and no horizontal scrolling.

Responsive layout:
- 320–430px: one-column hero; app-card **grid mode exactly 2 columns**; comfortable in-card labels and **separate** View Details + Download controls (buttons may stack; touch targets >=44 CSS px).
- Mobile list mode: full-width horizontal cards with logo/name/category and accessible View Details + Download actions.
- Tablet: adaptive 3-column grid where width permits.
- Desktop: 4–5 column directory grid, desktop nav, consistent max-width (~1200–1280px).
- Tested widths: 320, 360, 375, 390, 430, 768, 1024, 1280, 1440px.
- No cumulative layout shift from images; persistent view setting may use localStorage with safe fallback; keyboard and focus behavior must work if storage is disabled.

Homepage section order: header/navigation -> hero with meaningful H1 and informative text -> prominent directory search -> category/filter controls and grid/list switch -> featured verified apps -> complete directory (or linked full directory) -> recently substantively updated pages -> useful guides/blog highlights -> FAQs -> footer/disclosures. Search and filter must announce result counts and have accessible labels/empty states. Avoid paginating the initial 60 entries in a way that makes app URLs undiscoverable to crawlers.

## 3. ASSET IMPORT AND WEBP PIPELINE

Inspect each source image; do not blindly trust its extension or square dimensions. Create a deterministic image manifest mapping `{originalFilename, appId, slug, normalizedFilename, width, height, format, hash, ambiguous}`. Account for spaces, case differences, dots, numeric names, transparent PNGs, and several near-duplicates.

- **Never change/delete source originals** in `WEBP YONO LOGO`.
- Put normalized/optimized outputs in e.g. `public/images/apps/` or `src/assets/apps/`; establish one location strategy compatible with Astro's responsive image pipeline.
- Generate multiple appropriate WebP sizes per distinct source (e.g. 96, 192, 256, and up-to-512 for detail) **only if source resolution allows**. No upscaling. Preserve transparency and avoid added backgrounds/watermarks.
- Use appropriate actual rendered size, `srcset`/`sizes` when needed, intrinsic dimensions, lazy loading below fold, and priority for visible hero/LCP assets.
- For blog covers use WebP 1200x675 masters where available and responsive widths. Do not invent fake application screenshots or app UI screenshots from logos.
- Keep `favicon.svg` as SVG; generate PNG fallbacks from a confirmed brand mark when available.
- Generate an audit with source/output file sizes and visual comparisons. Do not promise a certain KB size if it cannot be achieved without visible degradation.
- Use a build-time image optimization pipeline (Astro Image tooling or Sharp) with reproducible commands; do not require manual online converters.

## 4. APPLICATION REGISTRY AND URL IDENTITY

Use workbook + inspected logos to produce a **verified registry** with stable IDs, canonical slugs, category, app name, source logo file, output logo path, verification state, download state, research sources, target keyword hypothesis and content readiness. Do not infer app identity from a random filename such as `714x672.png`, `MAIN LOGO`, or hash strings. Flag these to review.

Potential duplicates/identity conflicts to inspect carefully: `Club INR` variants; `Jaiho Arcade` variants; `Top Rummy` or `Love Rummy` hash-filename variants; `Jaiho 777` and `MAIN LOGO`; ambiguous `VIP Rummy`; and similar brand/number sequences. Use perceptual/hash comparisons as **review aids**, not the only basis to merge unrelated applications.

Root-level URLs are required:
- `/101z/`
- `/567-slots/`
- `/yono-777/`
- `/spin-gold/`
- `/rummy-91/`
- ...all distinct verified app slugs discovered from the workbook and images.

Reserve the system routes `/`, `/blog/`, `/guides/`, `/faq/`, `/support/`, `/about/`, `/privacy-policy/`, `/terms/`, `/disclaimer/`, `/games/` (if used), etc. Enforce slug uniqueness and detect route collisions at build time. Where an app is literally named **Yono Games**, distinguish `/yono-games/` app-specific information from homepage's broad **Yono Games** directory intent. Do not canonically collapse different user intents or rename a slug without tracking redirects.

Provide an inventory report with URL, app label, logo, keyword hypothesis, identity state, download state, published/indexable state, and research completeness. Do not create redundant indexable copies for logo variations.

## 5. DOWNLOAD BUTTON SYSTEM — EVERY PLATFORM

Every app card and app detail page must show a consistent download action **component**. Distinguish the UI existence from verified URL availability.

Data fields:
- `downloadStatus`: `verified | unverified | unavailable | removed`
- `downloadUrl`: URL or null
- `downloadSourceType`: `official-site | official-store | authorized-source | unknown`
- `downloadVerifiedAt`: date or null
- `sourceEvidenceUrl`: source URL or null
- `downloadNotes`: optional, factual text

Rules:
1. Only enable links when the destination is verified as an authorized source and the link has been checked; no fake URLs, generic fabricated APK paths, redirects to unrelated sites, or misleading "Download" action.
2. When missing, retain the CTA's visible position but label it **"Download unavailable"** or **"Link not verified"**, with informative accessible text and no `href`. Never send the user to `#`, a mock URL, or an arbitrary competing site.
3. Never directly host or distribute APK binaries unless rights/permission and safety have been established separately. Favor verified external download pages. External links should use `rel="noopener noreferrer"`, plus `sponsored` when genuinely sponsored; consider an interstitial or inline text showing the destination domain and source type. No forced or automatic downloads.
4. Track CTA clicks only with privacy-respecting analytics when configured; do not mark conversions falsely.
5. Avoid false claims about no-cost apps, bonuses, geographic eligibility, legal status, and Android availability. Where relevant, clearly distinguish informational content from an affiliated publisher and respect applicable age/geography requirements.

## 6. APPLICATION DETAIL PAGES — UNIQUE EDITORIAL WORK

Build **one reusable Astro layout** and **individual unique content files per distinct app**. Reusing section headings is allowed; reusing substantively identical paragraphs and answer blocks is not. Different app pages should have different information architecture/sections when their facts warrant it.

Recommended per-app editorial record:
- Actual canonical name, aliases, app category and verified owner/developer if known
- Differentiating original lead answering "What is [app]?" accurately
- Real distinct features/game modes/interface experience supported by reliable evidence
- App and platform compatibility, source, update/version only if verified
- Official/authorized download link info and how-to guidance, without unsafe APK-security bypasses
- Any real notable differences from similar apps (evidence-backed)
- Meaningful safety and source verification notes; accurate restrictions where known
- 3–6 actual app-specific questions and answers, only when answerable
- Related apps selected based on real connection/category, not random rotation
- Research references, reviewer notes, verification date, editorial status
- Uniquely authored title/meta/H1/OG image, canonical and specific schema fields

The supplied keyword workbook offers **candidate terms** and editorial angles, not independently verified claims. Research actual sites, store listings, publisher documents, user-provided data and reputable references when possible. Track evidence per app in `src/data/research/` or a `reports/source-ledger.csv` with URLs and verification timestamps. Do not cite unsupported claims or pretend a source was checked.

**Publication gate:**
- `draft`: route/content file prepared but insufficient evidence/unique editorial review -> not in production sitemap; don't serve as indexable content. In local preview may show a clearly marked unpublished preview.
- `review`: unique writing present, pending factual review -> noindex or excluded from release.
- `published`: independently verified, distinct content and correct metadata -> indexable static route.

Because the user wants an individual page for every platform, generate a content record and a working **development preview** for each unique registry item, while clearly recording which pages are **not** legitimately ready to publish. If supporting evidence exists, finish and publish that page. Do not falsely label fabricated/templated text as complete.

Build a test that flags duplicate exact titles/descriptions, duplicate slugs, missing logo/download status, nearly identical substantive paragraphs, thin published pages, and `published` records without evidence.

## 7. KEYWORD RESEARCH & MAPPING

Read `Yono_Jeeto_Keyword_Map_2026.xlsx` first. Preserve its hypotheses, but do not interpret it as verified monthly volume, KD, CPC, impressions, or traffic. If online research is available, inspect search results for app names and compare competitors/reputable sources; record source URLs, findings, time, and confidence. No fabricated metrics.

Keyword mapping model:
- Homepage: primary `Yono Games`; candidates `all Yono games`, `Yono games list`; informative directory, not a single-app landing page.
- Each app: primary **verified exact brand/application name**; secondary `[app] app`, `[app] download`, `[app] APK` (only when applicable), `[app] Android`, relevant verified troubleshooting questions.
- Blog: distinct long-tail informational topics, safety/installation guides, and evidence-based comparison posts. Avoid targeting the same intent on both a blog post and its app page.

Store a keyword record per app, with primary term, variants, search intent, URLs, editorial differentiation, whether query was independently validated, and URLs/dates of evidence. Write `reports/keyword-opportunity-map.md` and `reports/keyword-research-limitations.md`. If keyword-volume tooling is unavailable, mark volume/KD **unavailable** rather than estimating. Never auto-generate 60 almost-identical "[App] APK Download 2026" articles just to fill routes.

## 8. THE BLOG MUST BE REAL

Implement `/blog/` directory and `/blog/[slug]/` detail pages from a separate blog content collection. Include responsive article cards, category filters, publish/updated dates, breadcrumbs, authorship policy, real heading hierarchy, share metadata, related articles, and contextual links to relevant app profiles. Use independent SEO fields and `BlogPosting` JSON-LD when facts are available.

Read the workbook's `Blog Opportunities` sheet and set up candidate topics as **draft editorial assignments**, not dozens of automatically published generic posts. Seed a few **real, useful, evidence-backed articles** if sufficient references are available; otherwise provide the complete publish-ready blog infrastructure and clearly marked drafts. Focus on:
- What Yono Games are and how individual apps differ
- How to determine whether an Android APK source is authentic
- Android install/update troubleshooting without recommending security bypasses
- How card/board games work (clear informational rules)
- Grounded comparisons of specific apps with genuinely researched differences

Allow straightforward future publishing by adding one Markdown/MDX article with validated frontmatter. Generate appropriate taxonomy/canonical logic. Do not insert fake publication dates.

## 9. TECHNICAL SEO + ANSWER-FIRST EDITORIAL QUALITY

For each **indexable** page:
- Accurate unique `<title>`, meta description, one descriptive H1, semantic H2/H3, self-referencing canonical, appropriate `lang="en"` or `en-IN` only if chosen intentionally, Open Graph/Twitter metadata, meaningful OG images.
- Generate a correct sitemap for indexable pages only; `robots.txt` with sitemap reference; reasonable `noindex` handling for previews and drafts. Do not rely on robots.txt blocking to implement noindex (blocked crawlers cannot see meta noindex).
- Internal links: homepage -> app pages, category pages if substantive, apps -> relevant apps, blog -> relevant apps, apps -> relevant supporting articles. Avoid orphan published pages.
- JSON-LD graph only where meaningful and demonstrably true: `WebSite`, `Organization` (only with accurate organization identity), `CollectionPage`/`ItemList`, `BreadcrumbList`, `Blog`/`BlogPosting`, and `SoftwareApplication` or `MobileApplication` when supported by verified app information. Never invent rating, review, price, author, publisher, developer or distribution facts. Do not claim Google software-rich-result eligibility unless the actual Google-required properties are truthful and present. Markup must match visible content.
- FAQ sections should serve readers; do **not** promise FAQ rich results to a general gaming directory.
- User-friendly factual summaries and direct answers near the relevant questions, explicit supporting sources/dates when necessary, and transparent unknowns. This supports general usability and machine extraction, but don't use arbitrary keyword stuffing, forced schema, fake citations or AEO/GEO hacks.
- `public/llms.txt`: optional curated absolute links to published pages only; use truthful summaries. Update when routes change. This is not a substitute for sitemap/HTML.
- Author/editorial policy, contact, privacy disclosure, external-link/source policy, accessibility statement as appropriate; do not falsely represent being the official publisher of third-party apps.

Use official Google Search Central documentation as the authority for policy/schema; apply current documentation instead of unsupported SEO myths. Do not add a `meta keywords` tag just to satisfy an SEO browser extension; Google ignores it.

## 10. PERFORMANCE AND ACCESSIBILITY

Aim for **good** real-user CWV at the 75th percentile: LCP <=2.5s, INP <=200ms, CLS <=0.1. Verify through lab tests and real-user data when available; no guarantee from WebP conversion alone.

Implement: static rendering, small CSS/JS bundles, font-display swap with appropriate fallback metrics, above-the-fold image prioritization, below-fold lazy loading, explicit image aspect ratios, responsive sizes, no huge blocking sliders, reduced-motion, semantic landmarks, clear focus states, accessible dialogs/menus, sufficient contrast (WCAG AA), descriptive alt text (avoid repeating app name mechanically in adjacent text), 44px-friendly touch controls, no mobile overflow or unusably tiny controls.

Use performance budgets/reporting and run Lighthouse if tooling is available. If no browser is available, report that limitation, run build/static checks, and provide repeatable test instructions rather than claiming tests passed.

## 11. REQUIRED FILE ARCHITECTURE (ADAPT AS NEEDED)

```text
Yono-Jetto/
├── WEBP YONO LOGO/                 # untouched originals
├── Yono_Jeeto_Keyword_Map_2026.xlsx  # source workbook if present
├── public/
│   ├── images/apps/               # normalized optimized logos
│   ├── images/blog/               # optimized article covers
│   ├── favicon.svg
│   ├── robots.txt
│   └── llms.txt
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── MobileMenu.astro
│   │   ├── AppCard.astro
│   │   ├── AppDirectory.astro
│   │   ├── DownloadCTA.astro
│   │   ├── CategoryFilters.astro
│   │   ├── ViewToggle.astro
│   │   ├── AppQuickFacts.astro
│   │   ├── RelatedApps.astro
│   │   ├── ArticleCard.astro
│   │   ├── SeoHead.astro
│   │   └── Footer.astro
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   ├── AppLayout.astro
│   │   └── ArticleLayout.astro
│   ├── content/
│   │   ├── apps/                   # one independent app record per app
│   │   └── blog/                   # separate blog collection
│   ├── content.config.ts
│   ├── data/
│   │   ├── app-registry.*
│   │   ├── downloads.*
│   │   └── research/
│   ├── pages/
│   │   ├── index.astro
│   │   ├── [slug].astro             # root-level app detail routes
│   │   ├── blog/
│   │   │   ├── index.astro
│   │   │   └── [slug].astro
│   │   ├── faq.astro
│   │   ├── about.astro
│   │   ├── support.astro
│   │   ├── privacy-policy.astro
│   │   ├── terms.astro
│   │   └── disclaimer.astro
│   ├── styles/
│   │   ├── global.css
│   │   └── tokens.css
│   └── utils/
│       ├── seo.ts
│       ├── schema.ts
│       └── routes.ts
├── scripts/
│   ├── import-app-registry.*
│   ├── optimize-logos.*
│   ├── validate-content.*
│   └── audit-routes.*
├── reports/
│   ├── source-inventory.md
│   ├── app-page-readiness.csv
│   ├── keyword-opportunity-map.md
│   ├── keyword-research-limitations.md
│   ├── link-and-schema-audit.md
│   └── launch-qa.md
├── astro.config.mjs
├── package.json
├── tsconfig.json
└── README.md
```

Feel free to improve structure while preserving the functional responsibilities and root-level routes. A source workbook is not needed at runtime; make content reproducible from validated data files.

## 12. BUILD ORDER AND EXECUTION IN THIS SESSION

**Phase A — Audit and setup:** Inspect workspace, workbook, real images and duplicate candidates; bootstrap Astro and design tokens. Log blockers transparently.

**Phase B — Image processing:** Normalize logos with a reproducible WebP pipeline and deterministic slug mapping; preserve original imagery.

**Phase C — UI:** Build a polished mobile homepage and full directory with 2-column grid, working alternate list, search/filter/sort, consistent download and details actions, accessible navigation, and footer. Use actual logos, not dummy initials where a matched logo exists.

**Phase D — App routing:** Build individual root-level app routes, content schema, download URL gate, research status fields, breadcrumb navigation, related apps, and unique SEO metadata system. Generate coverage for all distinct apps. Research and author app-specific content where evidence exists; mark others as drafts and do not publish thin indexable pages.

**Phase E — Blog:** Implement complete blog system with an index, article template, metadata, categories, and researched supporting content where possible.

**Phase F — SEO/AI discovery:** Implement canonical tags, correct robots/sitemap, semantic schema, Open Graph images and optional `llms.txt`, only for validated published pages.

**Phase G — QA:** Run `npm install` (if appropriate), `npm run check`, `npm run build`, tests, and appropriate audits. Fix all actual build/type errors. Validate all generated app URLs, 404 behavior, logo paths, article links, source status and metadata, and download gate. Inspect production output HTML for meaningful content without JavaScript.

**Phase H — Handoff:** Update README with exact run/build/deploy steps. Write launch checklist and list unresolved identity/source/content/download inputs. If the environment cannot research online, say so; still complete the working architecture and local UX. No fake '100% complete' claims.

## 13. ACCEPTANCE TESTS — DO NOT SKIP

- [ ] App registry accounts for every original image and explains duplicate/ambiguous files.
- [ ] Original image directory untouched; normalized WebP output exists and sizes are recorded.
- [ ] Homepage renders at 320px and 390px with **two** columns in grid mode.
- [ ] Grid/list toggle, text search, filters and sorting work with keyboard and touch.
- [ ] Every distinct app has a correct root-level path and real matched logo.
- [ ] Every app card and detail page has Download CTA; verified URLs work; missing URLs clearly unavailable (no fake href).
- [ ] No duplicate/indexable app URLs for duplicate logos and no reserved-route collisions.
- [ ] All **published** pages have independently written content, real evidence, unique metadata and proper canonical/schema.
- [ ] Drafts are excluded from sitemaps and indexing; readiness report lists gaps.
- [ ] `/blog/` and blog article routes work, with unique metadata and links to applicable app pages.
- [ ] Valid robots, sitemap, optional `llms.txt`, structured data and no obvious orphan pages.
- [ ] Browser layout is accessible and images have correct dimensions and loading behavior.
- [ ] Build/type checks pass; record any unrun performance/browser tests honestly.
- [ ] README and QA reports document how owner can edit apps, keywords, download URLs and blog posts independently.

## 14. HANDOFF RESPONSE FORMAT

When done, respond with:
1. **Built and verified:** routes, components, count of real processed logo images, tests run, and production build status.
2. **Publishing readiness:** total distinct apps; number with unique researched content; number published versus draft; count of verified downloads; ambiguous duplicate/identity issues.
3. **Files changed / commands to run:** concrete relevant paths and commands.
4. **Remaining requirements:** exact missing download URLs, identity proof, app facts, images, web access or editorial review needed, with no assumptions.
5. **Recommended next step:** one practical prioritized action.

**START NOW:** First inspect the actual workspace and generate the source/duplicate inventory, then implement the complete Astro site. Do not reply with only a plan, mockup, sample components, a lecture, or an arbitrary fixed count of 60 indexable app pages. Deliver working source code and an honest verification report.
