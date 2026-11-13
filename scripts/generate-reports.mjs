#!/usr/bin/env node
/**
 * Generates the remaining editorial/SEO reports required by the
 * implementation brief: app-page-readiness.csv, keyword-opportunity-map.md,
 * keyword-research-limitations.md, and link-and-schema-audit.md.
 * Run after build-registry.mjs (reads src/data/app-registry.json) and after
 * content files exist (reads src/content/apps + src/content/blog status).
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFrontmatter } from './lib/frontmatter.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const REPORTS_DIR = path.join(ROOT, 'reports');
mkdirSync(REPORTS_DIR, { recursive: true });

const registry = JSON.parse(readFileSync(path.join(ROOT, 'src/data/app-registry.json'), 'utf-8'));

function statusOf(slug) {
  const file = path.join(ROOT, 'src/content/apps', `${slug}.md`);
  try {
    return readFrontmatter(file).data.status || 'unknown';
  } catch {
    return 'missing';
  }
}

// ---- app-page-readiness.csv -------------------------------------------
const csvHeader = [
  'slug', 'app_name', 'category', 'editorial_priority', 'identity_status', 'content_status',
  'download_status', 'logo_source_file', 'shared_artwork_with', 'route',
];
const csvRows = registry.map((r) => [
  r.slug,
  r.rawAppName,
  r.category,
  r.keyword.editorialPriority || '',
  r.identity.rawStatus,
  statusOf(r.slug),
  r.download.status,
  r.logo?.sourceFile || 'MISSING',
  r.sharedArtworkWith.join('|'),
  r.url,
]);
function csvEscape(v) {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}
const csv = [csvHeader.join(','), ...csvRows.map((row) => row.map(csvEscape).join(','))].join('\n') + '\n';
writeFileSync(path.join(REPORTS_DIR, 'app-page-readiness.csv'), csv);

// ---- keyword-opportunity-map.md ----------------------------------------
const byPriority = new Map();
for (const r of registry) {
  const p = r.keyword.editorialPriority || 'Unspecified';
  const list = byPriority.get(p) || [];
  list.push(r);
  byPriority.set(p, list);
}

const kwLines = [];
kwLines.push('# Keyword opportunity map');
kwLines.push('');
kwLines.push('Source: `Yono_Jeeto_Keyword_Map_2026.xlsx` (worksheet "App Keyword Map"), carried through unmodified into `src/data/app-registry.json`. These are **editorial hypotheses from an internal workbook, not verified search-volume, keyword-difficulty, CPC, or impression data.** No keyword tool was used to validate volume for this build; see `keyword-research-limitations.md` for what independent verification was and was not attempted.');
kwLines.push('');
kwLines.push(`Total apps mapped: **${registry.length}**`);
kwLines.push('');
for (const [priority, apps] of byPriority) {
  kwLines.push(`## ${priority} (${apps.length} apps)`);
  kwLines.push('');
  kwLines.push('| App | Slug | Category | Primary brand keyword | Secondary (app) | Download keyword | APK keyword | Troubleshooting keyword | Editorial angle |');
  kwLines.push('|---|---|---|---|---|---|---|---|---|');
  for (const a of apps) {
    kwLines.push(
      `| ${a.rawAppName} | ${a.slug} | ${a.category} | ${a.keyword.primaryBrandKeyword || ''} | ${a.keyword.appKeyword || ''} | ${a.keyword.downloadKeyword || ''} | ${a.keyword.apkKeyword || ''} | ${a.keyword.troubleshootingKeyword || ''} | ${a.keyword.editorialAngle || ''} |`
    );
  }
  kwLines.push('');
}
kwLines.push('## Homepage keyword model');
kwLines.push('');
kwLines.push('- Primary: `Yono Games` (broad directory intent — distinct from the `/yono-games/` single-app page, which targets the literal "Yono Games" app).');
kwLines.push('- Candidates: `all Yono games`, `Yono games list`.');
kwLines.push('- Treated as informational/navigational directory intent, not a single-app landing page.');
kwLines.push('');
kwLines.push('## Blog keyword model');
kwLines.push('');
kwLines.push('See `src/data/source/blog-opportunities.json` (from the workbook\'s "Blog Opportunities" sheet) for the full list of 12 candidate long-tail topics and their proposed URLs, search intent, and originality requirements. 4 are written and published; 8 remain draft editorial assignments — see `src/content/blog/*.md` for status.');
kwLines.push('');
writeFileSync(path.join(REPORTS_DIR, 'keyword-opportunity-map.md'), kwLines.join('\n'));

// ---- keyword-research-limitations.md ------------------------------------
const limLines = [
  '# Keyword research limitations',
  '',
  '## What the workbook is, and isn\'t',
  '',
  '`Yono_Jeeto_Keyword_Map_2026.xlsx` is an internal keyword **hypothesis and intent map**. Every row\'s "Research note" column says, verbatim: "Editorial hypothesis; no search volumes or keyword difficulty measured." We have treated that as authoritative and have not presented any number from this workbook as verified search volume, keyword difficulty, CPC, or impressions anywhere in the built site.',
  '',
  '## What independent verification was actually attempted',
  '',
  '### Phase 1 (initial implementation pass)',
  '',
  'Live web searches were run for the app names explicitly called out as required root routes in the brief (`101Z`, `Rummy 91`, `Spin Gold`, `Yono 777`) plus the brand-level term `Yono Games`, specifically to check for an official developer site, an official app-store listing, or any other independently checkable source of app facts. No official, independently verifiable source was found for any of the five; results were dominated by spam-pattern aggregator pages, pages offering guaranteed cash bonuses tied to an APK install, and mutually contradictory claims about the same app name.',
  '',
  '### Phase 2 (deeper per-app research on the 5 priority apps)',
  '',
  'At the owner\'s request, the same five priority apps (`Yono 777`, `Yono Rummy`, `Yono Games`, `Spin Gold`, `Rummy 91`) were researched again, more deeply: targeted Google Play searches per app name, plus direct fetches of the most-cited candidate "official" websites for each. Findings are recorded in full, with sources and dates, in each app\'s `researchRefs`/`reviewerNote`/`safetyNotes` fields (`src/content/apps/yono-777.md`, `yono-rummy.md`, `yono-games.md`, `spin-gold.md`, `rummy-91.md`). Summary:',
  '',
  '- **Every one of the 5 names is shared by multiple unrelated Android apps from different developers on Google Play**, often with directly conflicting claims about whether real money is involved (e.g. one "Spin Gold" listing explicitly denies any real-money component while another, under a different package name, advertises cashing coins out for real money). This concretely confirms the brief\'s warning not to assume similarly-named apps are identical — in this category, it is the norm, not the exception.',
  '- **`yonogames.com` / `www.yonogames.com`** present as a publisher site for "Yono Games" (claimed company "Yono Tech Co. Ltd. Inc.," claimed 2017 launch) but direct inspection found concrete fraud-adjacent indicators: substantial marketing copy appears copied from an unrelated product ("Gamezy," including a file literally named `gamezy-latest.apk`), a fabricated "Wait For Apk... 0% Downloaded" progress indicator, an unsubstantiated "ISO Certified Company" badge with no certificate shown, and large guaranteed-payout claims ("Rs 100,000 Bonus," "Win Upto ₹5 Crores Daily," "Won ₹2 Crore+" testimonials) with no company registration number anywhere on the page. This site is explicitly **not** treated as a verified source and is documented as a safety concern on the `/yono-games/` page itself.',
  '- **`yono777.com`** does not host its own content — it 301-redirects to a different domain (`yono777main.com`), which was not independently fetched. Domain-hopping like this is a common pattern for low-quality lead-generation operations and was treated as a reason for caution, not as evidence either way about the redirect target.',
  '- **`yonorummy.com`** presents as a rummy/Teen Patti content-and-APK-download guide site, not a software publisher — no company name, contact details, or privacy policy visible on its homepage, and it asserts (without support) that "Yono Rummy and Yonorummy refer to the same platform," a claim not repeated as fact in this build.',
  '- **`rummy-91in.com`**, named as an "official" site by a third-party profile page, **failed DNS resolution entirely** on direct verification (checked 2026-11-13) — the domain does not currently resolve. The claim is documented as unverifiable, not repeated as fact.',
  '',
  '### Phase 3 (batches 2 and 3 — 17 more apps)',
  '',
  'Research continued in two further batches: the remaining 7 "High editorial priority" apps (`101Z`, `ABC Rummy`, `IND Rummy`, `Jaiho Arcade`, `Spin 777`, `Top Rummy`, `Yono Arcade`), then the full "Jaiho" family plus the other apps explicitly named as example routes in the original brief (`Jaiho 777`, `Jaiho Rummy`, `Jaiho Slot`, `Jaiho Spin`, `Jaiho Win`, `Jaiho91`, `567 Slots`, `777 Game`, `789 Jackpot`, `VIP Rummy`). Full findings are in each app\'s content file. New patterns confirmed at larger scale:',
  '',
  '- **The same compromised-looking institutional-subdomain spam pattern recurred across at least four different countries\' real institutions** — a Colombian university (`unicordoba.edu.co`, dozens of subdomains), multiple Brazilian municipal/government and university domains (`*.gov.br`, `usp.br`, `ufmg.br`), and a US university housing subdomain (`grandavehousing.calpoly.edu`) — all hosting generic, templated app-install guides with no connection to the institution\'s actual purpose. This is strong evidence of a coordinated, multi-country SEO-spam operation targeting this app category specifically, not an isolated incident.',
  '- A third candidate "official" domain (`jaiho91-in.com`, cited only by a Muck Rack bio and a Hashnode profile, along with an unverified ₹500 bonus claim and a claimed Kolkata address) **failed to resolve** on direct check — the same outcome as `rummy-91in.com` and `yonogames.in` in Phase 2.',
  '- Third-party **APK redistribution and "MOD" sites** (`liteapks.com`, `apkmody.com`) appeared repeatedly as the only concrete "download option" for several apps (`567 Slots`, `789 Jackpot`), including one offering a modified ("MOD") APK alongside an "original" — modified APKs carry materially higher risk since they are altered by someone other than the developer.',
  '- At least one search returned **unverifiable, precise-sounding statistics** (a "4.3 rating from 71.8K reviews, 71.8M+ downloads" claim for a "777"-named app) quoted only on a third-party mirror page, not an actual store listing — a concrete example of why specific-looking numbers from an unverified source should not be trusted.',
  '- `VIP Rummy` is a concrete example of the brief\'s "do not assume similarly-named apps are identical" warning cutting the other way: a legitimate Apple App Store listing exists for a *differently-named* app ("VIP Games: Card & Board Online") that happens to include Gin Rummy — this was explicitly **not** treated as confirmation of anything about the "VIP Rummy" app behind this directory\'s logo.',
  '',
  'All 22 researched apps at this point were moved from `draft` to **`review`**, not `published` — every one of them is unique, evidence-based, cited content, and every one of them still lacks a verifiable official source. `review` pages remain `noindex` and excluded from the sitemap, identically to `draft`.',
  '',
  'This is a genuine, evidence-backed finding, not an excuse: it is the reason the download-CTA system still defaults every researched app to `downloadStatus: "unverified"` with no `downloadUrl`.',
  '',
  '### Phase 4 (remaining 38 apps — full registry now researched)',
  '',
  'The remaining 38 apps were researched across three further batches, completing independent research for **all 60 apps in the registry**. Full findings are in each app\'s content file (`researchRefs`/`reviewerNote`/`safetyNotes`). Notable new findings at this stage:',
  '',
  '- **The compromised-institutional-subdomain spam pattern now spans at least five countries**: Colombia, Brazil, and the US (documented in Phase 3), joined by an Indian state-government education portal (`schoolerp.ladakh.gov.in`, found researching `YN 777`) and further Brazilian municipal/university domains. This is no longer a handful of coincidences — it is a structural feature of search results for this entire app category.',
  '- **`apkmody.com` recurred as the "only download option" for at least six different, unrelated apps** across this research (Spin 777, 789 Jackpot, Bingo 101, IND Slots, Spin Lucky, YN 777/Yono 777) — strong evidence it functions as a generic third-party redistribution hub spanning this whole app category, not a channel tied to any one developer.',
  '- **Two apps (Spin Crush, Bingo 101) had multiple different unverified sources each naming a *different* "official" domain** for the same app — a pattern beyond simple absence of information, showing competing unverified claims that cannot both be right.',
  '- **One genuinely verifiable, checkable listing surfaced**: an Apple App Store listing for "Slots Winner™ Jackpot Casino" by a named publisher (Vegas Temptations Ltd), explicitly describing a social/virtual-coin game. This was *not* treated as confirmation that it is the same app as this directory\'s "Slots Winner" logo, since nothing ties the two together beyond a similar name — but it is recorded as the one case in this entire research pass where a real, named publisher could be identified at all.',
  '- **A few apps (Joy Rummy, Spin Winner, Spin 101, Max Rummy) had specific named-developer or install-count claims surface via third-party aggregators** (e.g. "ELINKDING WEBIT PRIVATE LIMITED," "Krishna Aslam Prabhakar," "Gameraftosa," "Allyonoguru") — concrete leads worth checking in a future verification pass, but none independently confirmed, since aggregator listings are not the same as a developer\'s own claim.',
  '- **This directory\'s own source-image audit surfaced a relevant cross-reference**: Yono Slots\' logo file is byte-identical to Yono Games\' and Yono Rummy\'s (see `reports/source-inventory.md`), a fact now also noted on the Yono Slots content page itself as a reason for added caution before any of the three can be published.',
  '- **Several apps (Rummy Zip, Share Slots, Neta VIP) had no search result naming them at all** — not even an unverified third-party claim — the most honest finding available for a handful of apps in this registry.',
  '',
  'All 60 apps in the registry are now `status: "review"` — none `published`. Every page carries unique, cited, evidence-based content; none has a verified official source or download URL. This completes the research scope requested; no further app research is planned until the owner either supplies verified download URLs (which will let the download system go live per-app independently of content status) or requests a second, deeper verification pass on specific high-priority apps.',
  '',
  '## What was not attempted',
  '',
  'Deeper verification (e.g. directly fetching every candidate domain found, as was done for a handful of Phase 2 domains) was not repeated for all 60 apps, given the consistent pattern found across the ones that were checked this way. A future editorial pass should prioritize directly fetching the specific candidate domains and named developers logged in each app\'s `researchRefs` — these are now cataloged and ready to check, rather than requiring fresh searches from scratch.',
  '',
  '## Centralized download-link import system',
  '',
  'A reproducible pipeline now exists for the owner to supply independently verified download URLs without touching generated files by hand: `npm run downloads:template` generates `Yono_Jeeto_Download_Links_Template.xlsx` (pre-filled with every app slug); the owner fills in `download_url`, `download_status`, `source_type`, `source_evidence_url`, `verified_at`, and `notes` per app and saves it as `Yono_Jeeto_Download_Links.xlsx` at the project root; `npm run downloads:import` validates it (never inventing or guessing a URL — a cell is only ever treated as `status: "verified"` when the workbook says so explicitly, has a plausible http(s) URL, and matches a real registry slug) and writes `src/data/source/download-overrides.json`; `npm run registry:build` merges that into `app-registry.json`. The Download CTA only ever renders a live link when `download.status === "verified"` and a URL is present — everything else continues to show "Download Link Pending" (no URL supplied/confirmed yet) or "Download unavailable" (checked, confirmed not to exist), independent of whether the app\'s content status is draft, review, or published. This was tested end-to-end with a disposable sample workbook (not committed) before this report was generated; no real URLs have been supplied yet, so every app\'s download status remains unverified.',
  '',
  '## What this means for launch',
  '',
  '- No keyword-volume tool (Ahrefs, SEMrush, Google Keyword Planner, etc.) was available in this environment; all volume/KD/CPC fields are marked "unavailable" by design, not estimated.',
  '- No app facts (features, developer identity, official download links, version numbers) have been independently verified for any of the 60 apps. All 60 app pages ship as **draft or review**, both excluded from the sitemap.',
  '- The 5 published blog articles were deliberately scoped to general, independently defensible knowledge (how APK source verification works, common Android install-block causes, standard Teen Patti rules, an explainer of the "Yono games" naming pattern, and now a dedicated warning-signs guide) that does not depend on verifying any specific app\'s unverifiable claims.',
  '- **Business-risk note for the site owner**: the "Yono"-branded app ecosystem researched here is saturated with low-quality and apparently fraudulent promotional sites (fake download progress bars, copied competitor content, unverifiable certification badges, large guaranteed-payout claims, and — now confirmed across four countries — compromised institutional subdomains hosting spam). `yonojeetogame.com` should be deliberately and visibly differentiated from that pattern — this build never shows bonus/payout claims, fake urgency, or unverified certification badges anywhere, and that design choice should be maintained going forward.',
  '',
];
writeFileSync(path.join(REPORTS_DIR, 'keyword-research-limitations.md'), limLines.join('\n'));

// ---- link-and-schema-audit.md -------------------------------------------
const appsDir = path.join(ROOT, 'src/content/apps');
const blogDir = path.join(ROOT, 'src/content/blog');
const appStatuses = readdirSync(appsDir).filter((f) => f.endsWith('.md')).map((f) => readFrontmatter(path.join(appsDir, f)).data.status);
const blogStatuses = readdirSync(blogDir).filter((f) => f.endsWith('.md')).map((f) => readFrontmatter(path.join(blogDir, f)).data.status);
const countBy = (arr, v) => arr.filter((x) => x === v).length;

const schemaLines = [
  '# Link & schema audit',
  '',
  '## Internal linking',
  '',
  '- Homepage → every app card (View details) and the full directory grid link to their root-level `/<slug>/` route (static, crawlable `<a href>`, no JS required).',
  '- Homepage → Blog highlights section links to up to 4 published posts and `/blog/`.',
  '- App detail pages → Related apps (same-category siblings, computed from the registry, not random).',
  '- Blog posts → cross-link to each other and to `/blog/verify-apk-download-source/` where relevant (see each post\'s "Related reading" section).',
  '- Footer → Directory, About, Support, Privacy, Terms, Disclaimer on every page.',
  '- No published/indexable page links to a draft/review (noindex) page as its primary call to action; draft app pages are reachable (by design, so crawlers *can* discover the route) but are not linked from any other published page\'s body copy beyond the directory grid itself, and carry `noindex`.',
  '',
  '## Robots & sitemap',
  '',
  '- `public/robots.txt`: allows all crawling, references `https://yonojeetogame.com/sitemap-index.xml`.',
  '- `@astrojs/sitemap` is configured with a build-time filter (see `astro.config.mjs`) that excludes every route whose content-collection `status` is not `published`, computed directly from the markdown frontmatter rather than relying on convention. Verified by `scripts/audit-routes.mjs` after each build (see `launch-qa.md`).',
  '- Every non-published page additionally carries `<meta name="robots" content="noindex, nofollow">` in rendered HTML (belt-and-suspenders: a crawler that ignores the sitemap filter, or reaches the page via a direct link, still sees noindex).',
  '- `public/llms.txt` (optional, non-ranking discovery file) is regenerated by `scripts/generate-llms-txt.mjs` and only ever lists `status: published` content.',
  '',
  '## Structured data (JSON-LD)',
  '',
  '- `WebSite` + `Organization` — homepage only, both using only facts true of this build (no fabricated founding date, address, rating, etc).',
  '- `CollectionPage` / `ItemList` — homepage (full app directory) and `/blog/` (published posts only).',
  '- `BreadcrumbList` — every app detail page and every blog post.',
  '- `BlogPosting` — published blog posts only (draft/review posts render the article body but omit this schema, since the schema claims a real publication).',
  '- `FAQPage` — homepage mini-FAQ and any app page with `faqs` entries, but **only emitted when the page is `published`** (see `src/layouts/AppLayout.astro`), so an unverified draft never claims FAQ rich-result eligibility.',
  '- `SoftwareApplication`/`MobileApplication` schema is **intentionally not implemented yet** — emitting it would require truthful `operatingSystem`, `applicationCategory`, and ideally `aggregateRating`/`offers` fields that are not available for any of the 60 apps at this time. Add it per-app only once those facts are independently verified.',
  '',
  '## Current publication counts (from this build)',
  '',
  `- App content files: ${appStatuses.length} total — draft: ${countBy(appStatuses, 'draft')}, review: ${countBy(appStatuses, 'review')}, published: ${countBy(appStatuses, 'published')}.`,
  `- Blog content files: ${blogStatuses.length} total — draft: ${countBy(blogStatuses, 'draft')}, review: ${countBy(blogStatuses, 'review')}, published: ${countBy(blogStatuses, 'published')}.`,
  '',
];
writeFileSync(path.join(REPORTS_DIR, 'link-and-schema-audit.md'), schemaLines.join('\n'));

// ---- verification-report.md --------------------------------------------
function readAppData(slug) {
  const file = path.join(appsDir, `${slug}.md`);
  try {
    return readFrontmatter(file).data;
  } catch {
    return null;
  }
}

const readyToPublish = [];
const researchedNeedsMoreInfo = [];
const notYetResearched = [];

for (const r of registry) {
  const data = readAppData(r.slug);
  const status = data?.status || 'unknown';
  if (status === 'published') {
    readyToPublish.push(r.slug);
  } else if (status === 'review') {
    researchedNeedsMoreInfo.push({ slug: r.slug, name: r.rawAppName, reviewerNote: data.reviewerNote || '' });
  } else {
    notYetResearched.push({ slug: r.slug, name: r.rawAppName, priority: r.keyword.editorialPriority || 'Standard editorial' });
  }
}

// `registry` already reflects any merged download-link overrides, since it was loaded from the
// freshly-built app-registry.json at the top of this script.
const registryWithDownloads = registry;
const downloadStatusCounts = { verified: 0, unverified: 0, unavailable: 0, removed: 0 };
for (const r of registryWithDownloads) {
  downloadStatusCounts[r.download.status] = (downloadStatusCounts[r.download.status] || 0) + 1;
}

const verLines = [];
verLines.push('# Verification report');
verLines.push('');
verLines.push(`Generated by \`scripts/generate-reports.mjs\` on ${new Date().toISOString().slice(0, 10)}. This is the authoritative pre-publication status for every app page and every download destination. Re-run \`npm run reports:generate\` after any research or import pass to refresh it.`);
verLines.push('');
verLines.push('## Summary');
verLines.push('');
verLines.push(`- **Ready to publish (indexable now): ${readyToPublish.length} / ${registry.length}**`);
verLines.push(`- **Researched, needs more information before publishing: ${researchedNeedsMoreInfo.length} / ${registry.length}**`);
verLines.push(`- **Not yet researched (still draft): ${notYetResearched.length} / ${registry.length}**`);
verLines.push(`- **Download destinations verified: ${downloadStatusCounts.verified} / ${registry.length}** (unverified: ${downloadStatusCounts.unverified}, unavailable: ${downloadStatusCounts.unavailable}, removed: ${downloadStatusCounts.removed})`);
verLines.push('');
verLines.push('No app is published until it has an independently verified, checkable publisher/source *and* unique evidence-backed content. No download button goes live until its specific URL has been independently checked and marked `verified` via the download-link import system (see `keyword-research-limitations.md`).');
verLines.push('');

verLines.push('## 1. Ready to publish');
verLines.push('');
if (readyToPublish.length === 0) {
  verLines.push('None yet. No app in this registry has both (a) a confirmed, checkable official publisher/source and (b) independently verified facts specific to the exact app behind its logo. See section 2 for the closest candidates and what is still missing for each.');
} else {
  verLines.push(readyToPublish.map((s) => `- ${s}`).join('\n'));
}
verLines.push('');

verLines.push('## 2. Researched — needs more information before publishing');
verLines.push('');
verLines.push('Every app below has unique, evidence-based content with cited sources (see its `researchRefs` and `reviewerNote`), but none produced a verifiable official source, so all remain `status: review` (noindex, excluded from the sitemap).');
verLines.push('');
verLines.push('| Slug | App name | What specifically is still missing |');
verLines.push('|---|---|---|');
for (const a of researchedNeedsMoreInfo) {
  verLines.push(`| ${a.slug} | ${a.name} | A specific, independently verified publisher or official source matching this exact app/logo — not yet found. |`);
}
verLines.push('');

verLines.push('## 3. Not yet researched');
verLines.push('');
verLines.push(`${notYetResearched.length} apps remain in \`draft\` with no independent research performed yet. Priority order (High editorial first):`);
verLines.push('');
verLines.push('| Slug | App name | Editorial priority |');
verLines.push('|---|---|---|');
for (const a of [...notYetResearched].sort((x, y) => (x.priority === 'High editorial' ? -1 : 1) - (y.priority === 'High editorial' ? -1 : 1))) {
  verLines.push(`| ${a.slug} | ${a.name} | ${a.priority} |`);
}
verLines.push('');

verLines.push('## 4. Download destinations');
verLines.push('');
verLines.push(`- Verified: **${downloadStatusCounts.verified}**`);
verLines.push(`- Unverified (no owner-supplied URL yet, or not yet confirmed): **${downloadStatusCounts.unverified}**`);
verLines.push(`- Unavailable: **${downloadStatusCounts.unavailable}**`);
verLines.push(`- Removed: **${downloadStatusCounts.removed}**`);
verLines.push('');
verLines.push('To add a verified download URL: fill in `Yono_Jeeto_Download_Links_Template.xlsx` (regenerate with `npm run downloads:template` if needed), save it as `Yono_Jeeto_Download_Links.xlsx` at the project root, then run `npm run downloads:import && npm run registry:build`. A row only produces a live Download button when its `download_status` column is exactly `verified` and `download_url` is a real, checked URL — see `reports/download-import-log.md` after each import for validation issues.');
verLines.push('');
verLines.push('Note: enabling a verified download does **not** publish an app page. Content status (draft/review/published) and download status are tracked and gated independently, exactly as requested — an app can have a live, verified download button while its page remains noindex pending content verification, or vice versa.');
verLines.push('');

writeFileSync(path.join(REPORTS_DIR, 'verification-report.md'), verLines.join('\n'));

console.log('Wrote app-page-readiness.csv, keyword-opportunity-map.md, keyword-research-limitations.md, link-and-schema-audit.md, verification-report.md');
