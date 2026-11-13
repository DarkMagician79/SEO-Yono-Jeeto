# Mobile QA / responsiveness audit

Performed via real Chrome (not headless simulation guesswork) at `http://localhost:4322` (production build via `astro preview`), 2026-11-13. Chrome launched via Playwright/CDP, real rendering engine, real JS execution.

## Critical bug found and fixed

**All client-side interactivity on the directory (search, category filters, sort, grid/list view toggle) was completely non-functional**, site-wide, before this audit. Root cause: `src/components/AppDirectory.astro`'s script used `document.currentScript?.closest('section')` to find its own root element. Astro emits inline component scripts as `<script type="module">`, and **`document.currentScript` is always `null` for module scripts** (spec-defined browser behavior, not a quirk) — so the entire script's `if (root) { ... }` body silently never ran. This was invisible to static HTML inspection and `curl`-based checks (which is how it survived two prior "builds pass" checkpoints) and only surfaced once a script was actually executed in a browser.

**Fix**: pass the section's `id` into the script via Astro's `define:vars` directive and use `document.getElementById(id)` instead. `define:vars` scripts are not processed as TypeScript, so all `<Type>` generic-cast annotations in that script were also removed (plain JS). Re-verified live in-browser after the fix: view toggle, search, and category filtering all now work correctly (see breakpoint screenshots below — list view, "rummy" search → 23/60 results, "Bingo" category → 2/60 results, all captured post-fix).

## Breakpoints tested (all 5 required, via real screenshots)

| Width | Page | Result |
|---|---|---|
| 320px | Homepage + directory grid | 2-column grid confirmed, no overflow, all controls fit and render correctly |
| 320px | Directory, List view (post-fix) | List toggle works, full-width horizontal cards |
| 360px | Homepage, mobile menu open | Dropdown nav opens correctly, all 5 links visible, no clipping |
| 375px | `/101z/` app detail page | Preview banner, breadcrumb, logo, quick facts, disabled download CTA all render cleanly |
| 390px | Directory, search "rummy" | Correctly filters to 23/60 apps, 2-column grid maintained |
| 430px | `/blog/what-are-yono-games/` | Article typography, meta row, breadcrumb all clean, no overflow |
| 768px | Directory, category filter "Bingo" | Desktop nav visible, filters to 2/60 apps, layout adapts correctly |

No horizontal scrolling or clipped content observed at any tested width.

## Static checks (whole-site, 81 built pages)

- **Broken internal links**: 0 / 78 unique internal hrefs checked across all 81 pages.
- **Duplicate `<title>`**: 0 duplicate groups across 81 pages (all unique).
- **Duplicate meta description**: 0 duplicate groups across 81 pages (all unique).
- **Canonical tags**: all 81 pages have a correct, self-referencing canonical URL.
- **Heading structure**: exactly one `<h1>` on every one of the 81 pages.
- **`lang` attribute**: `lang="en"` present and correct on every page.
- **Image `alt` attributes**: 0 `<img>` tags missing an `alt` attribute (decorative images correctly use `alt=""`; content images have descriptive alt text).
- **Image dimensions**: every `<img>` across all components has explicit `width`/`height` — no CLS risk from unsized images.
- `npm run check` (astro + TypeScript): 0 errors.
- `npm run build`: 81/81 pages built successfully.
- `node scripts/validate-content.mjs`: 0 errors.
- `node scripts/audit-routes.mjs --report`: 0 missing HTML, 0 robots-meta mismatches, 0 draft/review routes leaked into the sitemap.

## Performance / Core Web Vitals

- **CSS**: a single stylesheet, ~37.8 KB uncompressed, no render-blocking web font request.
- **JS**: no separate bundled `.js` file on the homepage — the only script is the inlined, now-fixed directory module. Blog/app/policy pages ship no custom JS at all (FAQ accordions and the mobile menu are native `<details>/<summary>`, zero script).
- **Fonts**: fixed a real inaccuracy — `global.css` declared `"Fraunces"` and `"Inter"` as primary font-family values, but neither was ever loaded via `<link>` or `@font-face`, so the browser was always silently falling back to Georgia/system-ui. Harmless in effect (fallbacks render correctly, confirmed in every screenshot above), but corrected to only declare fonts that are actually loaded — removes any ambiguity and avoids a future "why doesn't our brand font show up" question. No web font network request exists now, which is good for LCP/CLS but means there is currently no distinctive branded typeface; that would be a deliberate design decision (adding `@font-face`/Google Fonts with `font-display: swap`), not an audit fix, and was left out of scope per "do not change the established architecture."
- **Images**: homepage loads 60 lazy-loaded WebP logo thumbnails totaling ~551 KB combined (~9.2 KB average each); only the header brand mark loads eager. No upscaling (confirmed in Phase 1's image-optimization-audit.md).
- **Not tested**: no Lighthouse/PageSpeed Insights lab run (tool not installed in this environment) — bundle-size and lazy-loading evidence above substitutes for a lab score, but an actual LCP/INP/CLS number was not measured. Real-device testing and cross-browser testing (Safari/Firefox) were not performed — only Chromium was available and used for this audit.

## Visual consistency

Homepage, blog article, and app detail page were all screenshotted at multiple widths (see above) — consistent header/footer, consistent card styling, consistent typography scale and spacing across all three page types. No visual regressions found.
