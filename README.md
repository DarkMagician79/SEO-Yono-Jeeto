# YONO JEETO

An independent, informational directory of "Yono"-style rummy, slots, Teen Patti, bingo and arcade Android apps. Built with Astro 7 (static output), TypeScript strict, Tailwind CSS v4, and Astro Content Collections.

Production domain: `https://yonojeetogame.com/` — not yet deployed; DNS/hosting is not configured by this repository.

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build       # -> dist/
npm run preview     # serve the production build locally
npm run check        # astro + TypeScript check
```

Requires Node **>= 22.22.0**. (The repo pins `astro@7.4.1` rather than the newest `7.4.x`, because Astro 7.4.4+ raised its minimum Node requirement to 22.23.4, and the development machine used to build this had 22.23.2. Once your Node is >= 22.23.4, you can bump `astro` back to `^7.4.11` in `package.json`.)

## Data/content pipeline

Everything that is data-driven is reproducible from source files — nothing is hand-maintained that could instead be generated:

```bash
npm run pipeline
```

This runs, in order:

1. `downloads:import` — reads `Yono_Jeeto_Download_Links.xlsx` (if present at the project root) and writes `src/data/source/download-overrides.json`. A no-op if that file doesn't exist yet.
2. `registry:build` — reads `Yono_Jeeto_Keyword_Map_2026.xlsx` + `src/data/source/logo-file-map.json` + `src/data/source/download-overrides.json`, cross-references `WEBP YONO LOGO/`, and writes `src/data/app-registry.json` (the source of truth for identity/logo/keyword/download metadata) and `reports/source-inventory.md`.
3. `images:optimize` — generates normalized, responsive WebP derivatives into `public/images/apps/` and `public/images/brand/` (never touches `WEBP YONO LOGO/` itself), plus `src/data/image-manifest.json` and `reports/image-optimization-audit.md`.
4. `content:generate` — creates one `src/content/apps/<slug>.md` draft per registry entry, if it doesn't already exist (never overwrites hand-edited files).
5. `generate-blog-drafts.mjs` — seeds draft stubs in `src/content/blog/` for workbook "Blog Opportunities" rows that don't have a hand-written article yet.
6. `llms:generate` — writes `public/llms.txt`, listing only `status: published` content.
7. `reports:generate` — writes `reports/app-page-readiness.csv`, `reports/keyword-opportunity-map.md`, `reports/keyword-research-limitations.md`, `reports/link-and-schema-audit.md`, `reports/verification-report.md`.

### Adding verified download URLs

This never happens by hand-editing `app-registry.json`. Instead:

```bash
npm run downloads:template          # (re)generates Yono_Jeeto_Download_Links_Template.xlsx, one row per app
# fill in download_url / download_status / source_type / source_evidence_url / verified_at / notes per row,
# save your copy as Yono_Jeeto_Download_Links.xlsx at the project root
npm run downloads:import            # validates it -> src/data/source/download-overrides.json + reports/download-import-log.md
npm run registry:build              # merges it into src/data/app-registry.json
```

A row only produces a live "Download" button when its `download_status` cell is exactly `verified` **and** `download_url` is a real, checked URL — the import script never invents, guesses, or auto-promotes a URL, and downgrades anything inconsistent (e.g. `verified` with no URL, or a malformed URL) back to `unverified`. This is independent of an app's content status: a page can have a verified, live download button while it's still `draft`/`review` (noindex), or vice versa — publishing an app page and verifying its download are two separate editorial decisions.

Other useful scripts:

```bash
npm run validate:content    # content QA gate: duplicate slugs/titles, thin published pages, missing evidence, etc.
npm run build && node scripts/audit-routes.mjs --report   # post-build route/indexability audit -> reports/launch-qa.md
```

## How to edit things

- **An app's facts/editorial content**: edit `src/content/apps/<slug>.md`. Fields are validated against the schema in `src/content.config.ts`. Change `status` from `draft` to `review` or `published` only once the facts are independently verified — `published` also requires non-empty `researchRefs` and a `verifiedAt` date (enforced by `npm run validate:content`).
- **An app's logo, category, or keyword hypothesis**: these come from `src/data/app-registry.json`, which is generated — don't hand-edit it. Instead, edit the source: `Yono_Jeeto_Keyword_Map_2026.xlsx` (workbook) or `src/data/source/logo-file-map.json` (logo identity mapping), then re-run `npm run registry:build`.
- **A download URL**: use the download-link import system (see "Adding verified download URLs" above) — fill in `Yono_Jeeto_Download_Links.xlsx` and run `npm run downloads:import && npm run registry:build`. Don't hand-edit `download.*` fields in `app-registry.json` directly; they're overwritten by the next registry build unless they come through that import.
- **A blog post**: add a new Markdown file to `src/content/blog/` with the frontmatter shape used by the existing published posts (`src/content/blog/what-are-yono-games.md` is a good template). Set `status: published` and a real `publishDate` once it's ready.
- **Brand colors / design tokens**: `src/styles/global.css` (`@theme` block).
- **Reserved system routes** (to avoid an app slug colliding with a real page): `src/utils/routes.ts`.

## Architecture notes

- Every app and blog page carries an explicit **publication gate**: `draft` (preview only, `noindex`, excluded from the sitemap) → `review` (written, still `noindex`/excluded, pending a factual check) → `published` (independently verified, indexable). See `src/layouts/AppLayout.astro` / `ArticleLayout.astro`.
- The sitemap filter in `astro.config.mjs` reads content frontmatter directly at build time and excludes anything not `published` — this is enforced, not just conventional. `scripts/audit-routes.mjs` checks this (and the per-page `noindex` meta) after every build.
- The download CTA (`src/components/DownloadCTA.astro`) never renders a fabricated or placeholder `href`. Unless `downloadStatus === 'verified'` and a URL is present, it renders a non-interactive element instead — "Download Link Pending" when no URL has been supplied/confirmed yet, or "Download unavailable" when a source was specifically checked and found not to exist.
- Mobile grid is a static `grid-cols-2` (Tailwind) at the base breakpoint — true 2-column layout from 320px up, no JavaScript required to see it or to follow any app link. The grid/list view toggle, search, filter, and sort are a progressive-enhancement `<script>` in `src/components/AppDirectory.astro`; without JS, the full 2-column grid of every app (with working links) still renders.

## Deployment (existing aaPanel + Nginx host)

- Build command: `npm run build`
- Output directory: `dist`
- No SSR adapter is configured — this is a fully static site (`output: 'static'` in `astro.config.mjs`).
- Production target is the **existing** aaPanel + Nginx site for `yonojeetogame.com` — not Cloudflare Pages, and not a new aaPanel site. Full instructions, Nginx config, and deploy/rollback scripts: **[`docs/AAPANEL_DEPLOYMENT.md`](docs/AAPANEL_DEPLOYMENT.md)**.
- Before first deploy: add a real support contact channel (see `src/pages/support.astro` — a placeholder notice currently marks this as not yet configured).

## Reports

See `reports/` for the full audit trail: source inventory, image optimization audit, keyword opportunity map and research limitations, link/schema audit, app-page-readiness CSV, and launch QA. `reports/launch-qa.md` is regenerated by `node scripts/audit-routes.mjs --report` after each production build.
