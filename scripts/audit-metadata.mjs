#!/usr/bin/env node
/**
 * Site-wide metadata quality gate. Inspects the BUILT HTML in dist/ (run
 * `npm run build` first) for every generated public route — not just
 * frontmatter — and reports title/description length, duplicates, canonical
 * correctness, robots directives, sitemap membership, H1 count, and
 * structured-data presence.
 *
 * Exit code is non-zero only for MEANINGFUL failures (missing/duplicate
 * title or description, broken/missing canonical, a robots/sitemap
 * mismatch — an indexable page missing from the sitemap, or a noindex page
 * present in it). Being outside the ~50-60 / ~140-160 character target
 * range is reported as an editorial warning, never a build failure, per
 * the "editorial targets, not hard limits" rule.
 */
import { readFileSync, readdirSync, statSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFrontmatter } from './lib/frontmatter.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DIST = path.join(ROOT, 'dist');
const REPORTS_DIR = path.join(ROOT, 'reports');

if (!existsSync(DIST)) {
  console.error('dist/ not found — run `npm run build` first.');
  process.exit(1);
}

const TITLE_MIN = 50;
const TITLE_MAX = 60;
const TITLE_HARD_MAX = 65; // "avoid titles above ~65 characters... when a better natural version is possible"
const DESC_MIN = 140;
const DESC_MAX = 160;

// ---- Build lookup tables from source content (for primary keyword / page type) -----
const appsDir = path.join(ROOT, 'src/content/apps');
const appBySlug = new Map();
for (const file of readdirSync(appsDir).filter((f) => f.endsWith('.md'))) {
  const { data } = readFrontmatter(path.join(appsDir, file));
  appBySlug.set(data.slug || file.replace(/\.md$/, ''), data);
}

const blogDir = path.join(ROOT, 'src/content/blog');
const blogBySlug = new Map();
for (const file of readdirSync(blogDir).filter((f) => f.endsWith('.md'))) {
  const slug = file.replace(/\.md$/, '');
  const { data } = readFrontmatter(path.join(blogDir, file));
  blogBySlug.set(slug, data);
}

// ---- Sitemap membership -----------------------------------------------
function readSitemapUrls() {
  const indexPath = path.join(DIST, 'sitemap-index.xml');
  const urls = new Set();
  if (!existsSync(indexPath)) return urls;
  const indexXml = readFileSync(indexPath, 'utf-8');
  const children = [...indexXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  for (const childUrl of children) {
    const fileName = childUrl.split('/').pop();
    const childPath = path.join(DIST, fileName);
    if (!existsSync(childPath)) continue;
    const childXml = readFileSync(childPath, 'utf-8');
    for (const m of childXml.matchAll(/<loc>([^<]+)<\/loc>/g)) urls.add(m[1]);
  }
  return urls;
}
const sitemapUrls = readSitemapUrls();

// ---- Walk dist for HTML files -------------------------------------------
function findHtmlFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...findHtmlFiles(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&apos;/g, "'");
}

function urlPathFor(htmlFile) {
  const rel = path.relative(DIST, htmlFile).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel === '404.html') return '/404.html';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

function pageTypeAndKeyword(urlPath) {
  if (urlPath === '/') return { type: 'Homepage', keyword: 'Yono Games' };
  if (urlPath === '/404.html') return { type: '404', keyword: null };
  if (urlPath === '/blog/') return { type: 'Blog index', keyword: 'YONO JEETO blog' };
  const blogMatch = urlPath.match(/^\/blog\/([^/]+)\/$/);
  if (blogMatch) {
    const data = blogBySlug.get(blogMatch[1]);
    return { type: data?.status === 'published' ? 'Blog post (published)' : 'Blog post (draft/review)', keyword: data?.title ?? blogMatch[1] };
  }
  if (urlPath === '/about/') return { type: 'Info page', keyword: 'About YONO JEETO' };
  if (urlPath === '/support/') return { type: 'Info page', keyword: 'Support & corrections' };
  if (urlPath === '/faq/') return { type: 'Info page', keyword: 'FAQ' };
  if (urlPath === '/privacy-policy/') return { type: 'Legal page', keyword: 'Privacy Policy' };
  if (urlPath === '/terms/') return { type: 'Legal page', keyword: 'Terms of Use' };
  if (urlPath === '/disclaimer/') return { type: 'Legal page', keyword: 'Disclaimer' };
  const appMatch = urlPath.match(/^\/([^/]+)\/$/);
  if (appMatch && appBySlug.has(appMatch[1])) {
    const data = appBySlug.get(appMatch[1]);
    return { type: data.status === 'published' ? 'App page (published)' : 'App page (review/draft)', keyword: data.appName };
  }
  return { type: 'Other', keyword: null };
}

const files = findHtmlFiles(DIST);
const rows = [];

for (const file of files) {
  const html = readFileSync(file, 'utf-8');
  if (html.includes('http-equiv="refresh"') && !/<h1[\s>]/.test(html)) continue; // Astro redirect stub, not a content page
  const urlPath = urlPathFor(file);
  const { type, keyword } = pageTypeAndKeyword(urlPath);

  const titleMatch = html.match(/<title>([^<]*)<\/title>/);
  const title = titleMatch ? decodeEntities(titleMatch[1]) : '';
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
  const description = descMatch ? decodeEntities(descMatch[1]) : '';
  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]*)"/);
  const canonical = canonicalMatch ? canonicalMatch[1] : '';
  const robotsMatch = html.match(/<meta name="robots" content="([^"]*)"/);
  const robots = robotsMatch ? robotsMatch[1] : '(none)';
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  const hasJsonLd = /<script type="application\/ld\+json">/.test(html);

  const expectedCanonical = `https://yonojeetogame.com${urlPath}`;
  const canonicalOk = canonical === expectedCanonical;
  const isIndexable = robots.includes('index') && !robots.includes('noindex');
  const inSitemap = sitemapUrls.has(expectedCanonical) || sitemapUrls.has(canonical);

  rows.push({
    urlPath,
    type,
    keyword,
    title,
    titleLen: title.length,
    description,
    descLen: description.length,
    canonical,
    canonicalOk,
    robots,
    isIndexable,
    inSitemap,
    h1Count,
    hasJsonLd,
  });
}

rows.sort((a, b) => a.urlPath.localeCompare(b.urlPath));

// ---- Duplicate detection (across ALL audited pages) ----------------------
const titleOwners = new Map();
const descOwners = new Map();
for (const r of rows) {
  if (r.title) (titleOwners.get(r.title) ?? titleOwners.set(r.title, []).get(r.title)).push(r.urlPath);
  if (r.description) (descOwners.get(r.description) ?? descOwners.set(r.description, []).get(r.description)).push(r.urlPath);
}

const errors = [];
const warnings = [];

for (const r of rows) {
  const issues = [];
  const is404 = r.type === '404';

  if (!is404) {
    if (!r.title) {
      issues.push('Missing <title>');
      errors.push(`${r.urlPath}: missing <title>`);
    } else {
      const dupTitles = titleOwners.get(r.title);
      if (dupTitles.length > 1) {
        issues.push(`Duplicate title (shared with ${dupTitles.filter((u) => u !== r.urlPath).join(', ')})`);
        errors.push(`${r.urlPath}: duplicate title shared with ${dupTitles.filter((u) => u !== r.urlPath).join(', ')}`);
      }
      if (r.titleLen > TITLE_HARD_MAX) {
        issues.push(`Title ${r.titleLen} chars (over ~${TITLE_HARD_MAX} hard-avoid threshold)`);
        warnings.push(`${r.urlPath}: title ${r.titleLen} chars, over ~${TITLE_HARD_MAX}`);
      } else if (r.titleLen < TITLE_MIN || r.titleLen > TITLE_MAX) {
        issues.push(`Title ${r.titleLen} chars (target ${TITLE_MIN}-${TITLE_MAX})`);
        warnings.push(`${r.urlPath}: title ${r.titleLen} chars, outside ${TITLE_MIN}-${TITLE_MAX} target`);
      }
    }

    if (!r.description) {
      issues.push('Missing meta description');
      errors.push(`${r.urlPath}: missing meta description`);
    } else {
      const dupDescs = descOwners.get(r.description);
      if (dupDescs.length > 1) {
        issues.push(`Duplicate description (shared with ${dupDescs.filter((u) => u !== r.urlPath).join(', ')})`);
        errors.push(`${r.urlPath}: duplicate description shared with ${dupDescs.filter((u) => u !== r.urlPath).join(', ')}`);
      }
      if (r.descLen < DESC_MIN || r.descLen > DESC_MAX) {
        issues.push(`Description ${r.descLen} chars (target ${DESC_MIN}-${DESC_MAX})`);
        warnings.push(`${r.urlPath}: description ${r.descLen} chars, outside ${DESC_MIN}-${DESC_MAX} target`);
      }
    }

    if (!r.canonicalOk) {
      issues.push(`Canonical mismatch/missing (got "${r.canonical || '(none)'}")`);
      errors.push(`${r.urlPath}: canonical mismatch — expected https://yonojeetogame.com${r.urlPath}, got "${r.canonical || '(none)'}"`);
    }

    if (r.h1Count !== 1) {
      issues.push(`${r.h1Count} H1 elements (expected exactly 1)`);
      errors.push(`${r.urlPath}: ${r.h1Count} H1 elements, expected exactly 1`);
    }

    if (r.isIndexable && !r.inSitemap) {
      issues.push('Indexable but missing from sitemap');
      errors.push(`${r.urlPath}: robots allows indexing but URL is not in the sitemap`);
    }
    if (!r.isIndexable && r.inSitemap) {
      issues.push('noindex but present in sitemap');
      errors.push(`${r.urlPath}: robots says noindex but URL is present in the sitemap`);
    }
  }

  r.issues = issues;
  r.recommendation = issues.length === 0 ? 'None' : issues.some((i) => i.startsWith('Title') || i.startsWith('Description'))
    ? 'Tighten length to target range if a stronger natural phrasing exists; otherwise keep as a documented exception.'
    : 'Fix the flagged structural issue before publishing.';
}

// ---- Totals ---------------------------------------------------------------
const byType = {};
for (const r of rows) (byType[r.type] ??= []).push(r);

const titleInRange = rows.filter((r) => r.type !== '404' && r.titleLen >= TITLE_MIN && r.titleLen <= TITLE_MAX).length;
const titleOutRange = rows.filter((r) => r.type !== '404').length - titleInRange;
const descInRange = rows.filter((r) => r.type !== '404' && r.descLen >= DESC_MIN && r.descLen <= DESC_MAX).length;
const descOutRange = rows.filter((r) => r.type !== '404').length - descInRange;
const duplicateTitles = [...titleOwners.values()].filter((v) => v.length > 1).length;
const duplicateDescs = [...descOwners.values()].filter((v) => v.length > 1).length;
const badCanonical = rows.filter((r) => r.type !== '404' && !r.canonicalOk).length;
const sitemapMismatches = rows.filter((r) => r.type !== '404' && ((r.isIndexable && !r.inSitemap) || (!r.isIndexable && r.inSitemap))).length;
const missingJsonLd = rows.filter((r) => r.type !== '404' && r.isIndexable && !r.hasJsonLd).length;

// ---- Write reports ----------------------------------------------------------
mkdirSync(REPORTS_DIR, { recursive: true });

const csvEscape = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csvHeader = ['URL', 'Page type', 'Primary keyword', 'Title', 'Title characters', 'Description', 'Description characters', 'Canonical', 'Robots', 'In sitemap?', 'Duplicate?', 'Issues', 'Recommendation'];
const csvLines = [csvHeader.map(csvEscape).join(',')];
for (const r of rows) {
  const dup = r.issues.some((i) => i.startsWith('Duplicate')) ? 'Yes' : 'No';
  csvLines.push([
    r.urlPath, r.type, r.keyword ?? '', r.title, r.titleLen, r.description, r.descLen,
    r.canonical, r.robots, r.inSitemap ? 'Yes' : 'No', dup, r.issues.join('; ') || 'None', r.recommendation,
  ].map(csvEscape).join(','));
}
writeFileSync(path.join(REPORTS_DIR, 'sitewide-metadata-audit.csv'), csvLines.join('\n') + '\n');

const md = [];
md.push('# Site-wide metadata audit');
md.push('');
md.push(`Generated by \`npm run seo:audit\` against the built \`dist/\` output. ${rows.length} pages audited.`);
md.push('');
md.push('## Totals by page type');
md.push('');
md.push('| Page type | Count |');
md.push('|---|---|');
for (const [type, list] of Object.entries(byType)) md.push(`| ${type} | ${list.length} |`);
md.push('');
md.push('## Summary counts');
md.push('');
md.push(`- Titles in ${TITLE_MIN}-${TITLE_MAX} char target: **${titleInRange}** / out of range: **${titleOutRange}**`);
md.push(`- Descriptions in ${DESC_MIN}-${DESC_MAX} char target: **${descInRange}** / out of range: **${descOutRange}**`);
md.push(`- Duplicate title groups: **${duplicateTitles}**`);
md.push(`- Duplicate description groups: **${duplicateDescs}**`);
md.push(`- Pages with a non-canonical/malformed/missing canonical: **${badCanonical}**`);
md.push(`- Robots/sitemap mismatches (indexable-but-excluded or noindex-but-included): **${sitemapMismatches}**`);
md.push(`- Indexable pages missing JSON-LD structured data: **${missingJsonLd}**`);
md.push('');
md.push(`**Build-blocking errors: ${errors.length}** (missing/duplicate metadata, broken canonical, wrong H1 count, robots/sitemap mismatch)`);
md.push(`**Editorial warnings: ${warnings.length}** (title/description outside the target length range — not a failure)`);
md.push('');

for (const [type, list] of Object.entries(byType)) {
  md.push(`## ${type} (${list.length})`);
  md.push('');
  md.push('| URL | Title (chars) | Description (chars) | Canonical OK | Robots | Sitemap | Issues |');
  md.push('|---|---|---|---|---|---|---|');
  for (const r of list) {
    md.push(`| ${r.urlPath} | ${r.title} (${r.titleLen}) | ${r.description.slice(0, 80)}${r.description.length > 80 ? '…' : ''} (${r.descLen}) | ${r.canonicalOk ? 'Yes' : 'NO'} | ${r.robots} | ${r.inSitemap ? 'Yes' : 'No'} | ${r.issues.join('; ') || 'None'} |`);
  }
  md.push('');
}

if (errors.length > 0) {
  md.push('## Blocking errors');
  md.push('');
  for (const e of errors) md.push(`- ${e}`);
  md.push('');
}
if (warnings.length > 0) {
  md.push('## Editorial warnings (length targets)');
  md.push('');
  for (const w of warnings) md.push(`- ${w}`);
  md.push('');
}

writeFileSync(path.join(REPORTS_DIR, 'sitewide-metadata-audit.md'), md.join('\n'));

console.log(`Metadata audit: ${rows.length} pages. ${errors.length} blocking error(s), ${warnings.length} editorial warning(s).`);
console.log('Wrote reports/sitewide-metadata-audit.md and reports/sitewide-metadata-audit.csv');

if (errors.length > 0) {
  console.log('\nBlocking errors:');
  for (const e of errors) console.log(`  [ERROR] ${e}`);
  process.exitCode = 1;
}
