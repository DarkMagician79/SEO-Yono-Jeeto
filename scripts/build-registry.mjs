#!/usr/bin/env node
/**
 * Reads Yono_Jeeto_Keyword_Map_2026.xlsx + src/data/source/logo-file-map.json,
 * cross-references them against the actual files in "WEBP YONO LOGO/", and
 * writes:
 *   - src/data/app-registry.json   (source of truth consumed by content.config.ts)
 *   - reports/source-inventory.md  (human-readable audit trail)
 *
 * Re-run any time the workbook or logo-file-map.json changes. The workbook
 * itself is never modified.
 */
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const LOGO_DIR = path.join(ROOT, 'WEBP YONO LOGO');
const WORKBOOK_PATH = path.join(ROOT, 'Yono_Jeeto_Keyword_Map_2026.xlsx');
const LOGO_MAP_PATH = path.join(ROOT, 'src/data/source/logo-file-map.json');
const DOWNLOAD_OVERRIDES_PATH = path.join(ROOT, 'src/data/source/download-overrides.json');
const OUT_REGISTRY = path.join(ROOT, 'src/data/app-registry.json');
const OUT_REPORT = path.join(ROOT, 'reports/source-inventory.md');

let downloadOverrides = {};
try {
  downloadOverrides = JSON.parse(readFileSync(DOWNLOAD_OVERRIDES_PATH, 'utf-8'));
} catch {
  // No overrides imported yet (npm run downloads:import hasn't been run) — every app keeps the unverified default below.
}

function sha1(buf) {
  return createHash('sha1').update(buf).digest('hex').slice(0, 10);
}

function readImageDims(buf, ext) {
  // Minimal dimension sniffers so we don't need a binary dep for this build step.
  if (ext === '.png') {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (ext === '.webp') {
    if (buf.toString('ascii', 12, 16) === 'VP8X') {
      const w = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      const h = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
      return { width: w, height: h };
    }
    if (buf.toString('ascii', 12, 16) === 'VP8 ') {
      const w = buf.readUInt16LE(26) & 0x3fff;
      const h = buf.readUInt16LE(28) & 0x3fff;
      return { width: w, height: h };
    }
    if (buf.toString('ascii', 12, 16) === 'VP8L') {
      const b0 = buf[21], b1 = buf[22], b2 = buf[23], b3 = buf[24];
      const w = 1 + (((b1 & 0x3f) << 8) | b0);
      const h = 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
      return { width: w, height: h };
    }
    return { width: null, height: null };
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    let offset = 2;
    while (offset < buf.length) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        return { height: buf.readUInt16BE(offset + 5), width: buf.readUInt16BE(offset + 7) };
      }
      offset += 2 + buf.readUInt16BE(offset + 2);
    }
    return { width: null, height: null };
  }
  return { width: null, height: null };
}

// ---- 1. Load workbook -------------------------------------------------
const wb = XLSX.readFile(WORKBOOK_PATH);
const appSheet = XLSX.utils.sheet_to_json(wb.Sheets['App Keyword Map']);
const blogSheet = XLSX.utils.sheet_to_json(wb.Sheets['Blog Opportunities']);

// ---- 2. Load logo file map + inspect real files -----------------------
const logoMap = JSON.parse(readFileSync(LOGO_MAP_PATH, 'utf-8'));
const diskFiles = readdirSync(LOGO_DIR).filter((f) => statSync(path.join(LOGO_DIR, f)).isFile());

const fileInfo = new Map();
for (const file of diskFiles) {
  const full = path.join(LOGO_DIR, file);
  const buf = readFileSync(full);
  const ext = path.extname(file).toLowerCase();
  const { width, height } = readImageDims(buf, ext);
  fileInfo.set(file, {
    file,
    bytes: buf.length,
    width,
    height,
    format: ext.replace('.', ''),
    hash: sha1(buf),
  });
}

// sanity: every mapped file must exist on disk
const mappedFiles = new Set(logoMap.map((m) => m.file));
const missingOnDisk = logoMap.filter((m) => !fileInfo.has(m.file));
const unmappedOnDisk = diskFiles.filter((f) => !mappedFiles.has(f));

const bySlugPrimary = new Map();
const altArtBySlug = new Map();
const duplicates = [];
for (const entry of logoMap) {
  if (entry.role === 'primary') {
    if (bySlugPrimary.has(entry.slug)) {
      throw new Error(`Duplicate primary logo mapping for slug "${entry.slug}": ${entry.file} vs ${bySlugPrimary.get(entry.slug).file}`);
    }
    bySlugPrimary.set(entry.slug, entry);
  } else if (entry.role === 'alt-art') {
    altArtBySlug.set(entry.slug, entry);
  } else if (entry.role === 'duplicate') {
    duplicates.push(entry);
  }
}

// ---- 3. Merge with workbook rows --------------------------------------
const RESERVED_ROUTES = new Set([
  '', 'blog', 'guides', 'faq', 'support', 'about', 'privacy-policy', 'terms', 'disclaimer', 'games', 'preview',
]);

const registry = [];
const slugsSeen = new Set();
const missingLogoForSlug = [];
const reservedCollisions = [];

for (const row of appSheet) {
  const slug = String(row['Slug'] || '').trim();
  if (!slug) continue;
  if (slugsSeen.has(slug)) {
    throw new Error(`Duplicate slug in workbook: ${slug}`);
  }
  slugsSeen.add(slug);
  if (RESERVED_ROUTES.has(slug)) {
    reservedCollisions.push(slug);
  }

  const primary = bySlugPrimary.get(slug);
  if (!primary) {
    missingLogoForSlug.push(slug);
  }
  const altArt = altArtBySlug.get(slug) || null;
  const info = primary ? fileInfo.get(primary.file) : null;
  const altInfo = altArt ? fileInfo.get(altArt.file) : null;

  const rawIdentity = String(row['Identity status'] || '').trim();
  const needsIdentityReview = /verify/i.test(rawIdentity);

  registry.push({
    id: slug,
    slug,
    appName: String(row['App name'] || '').replace(/\s*\(verify identity\)\s*/i, '').trim(),
    rawAppName: String(row['App name'] || '').trim(),
    category: String(row['Category'] || '').trim(),
    url: `/${slug}/`,
    logo: primary
      ? {
          sourceFile: primary.file,
          sourceNote: primary.note || null,
          width: info?.width ?? null,
          height: info?.height ?? null,
          format: info?.format ?? null,
          hash: info?.hash ?? null,
        }
      : null,
    logoAltArt: altArt
      ? {
          sourceFile: altArt.file,
          sourceNote: altArt.note || null,
          width: altInfo?.width ?? null,
          height: altInfo?.height ?? null,
          format: altInfo?.format ?? null,
          hash: altInfo?.hash ?? null,
        }
      : null,
    sharedArtworkWith: logoMap
      .filter((m) => m.role === 'primary' && m.slug !== slug && info && fileInfo.get(m.file)?.hash === info.hash)
      .map((m) => m.slug),
    identity: {
      status: needsIdentityReview ? 'needs-review' : 'unverified',
      rawStatus: rawIdentity,
    },
    keyword: {
      primaryBrandKeyword: row['Primary brand keyword'] || null,
      appKeyword: row['Secondary - app'] || null,
      downloadKeyword: row['Download intent*'] || null,
      apkKeyword: row['APK intent*'] || null,
      troubleshootingKeyword: row['Troubleshooting intent'] || null,
      searchIntent: row['Search intent'] || null,
      editorialAngle: row['Unique editorial research angle'] || null,
      editorialPriority: row['Editorial priority**'] || null,
      researchNote: row['Research note'] || null,
      source: 'Yono_Jeeto_Keyword_Map_2026.xlsx — App Keyword Map (hypothesis, not verified volume/KD/CPC)',
    },
    download: downloadOverrides[slug]
      ? {
          status: downloadOverrides[slug].status,
          url: downloadOverrides[slug].url,
          sourceType: downloadOverrides[slug].sourceType,
          verifiedAt: downloadOverrides[slug].verifiedAt,
          sourceEvidenceUrl: downloadOverrides[slug].sourceEvidenceUrl,
          notes: downloadOverrides[slug].notes || 'Imported from Yono_Jeeto_Download_Links.xlsx via scripts/import-download-urls.mjs.',
        }
      : {
          status: 'unverified',
          url: null,
          sourceType: 'unknown',
          verifiedAt: null,
          sourceEvidenceUrl: null,
          notes: 'No authorized official download source was identified or checked during this implementation pass. Do not publish a link until verified.',
        },
    content: {
      status: 'draft',
      publishReason: 'No independently verified, app-specific factual research is on file yet. Route and data record exist; editorial content is not indexable until evidence is added and status is promoted to "published".',
    },
  });
}

if (missingLogoForSlug.length) {
  throw new Error(`No primary logo mapped for workbook slugs: ${missingLogoForSlug.join(', ')}`);
}
if (reservedCollisions.length) {
  throw new Error(`App slugs collide with reserved system routes: ${reservedCollisions.join(', ')}`);
}

// ---- 4. Write registry --------------------------------------------------
mkdirSync(path.dirname(OUT_REGISTRY), { recursive: true });
writeFileSync(OUT_REGISTRY, JSON.stringify(registry, null, 2) + '\n');

// ---- 5. Write source-inventory report -----------------------------------
mkdirSync(path.dirname(OUT_REPORT), { recursive: true });

const sharedArtGroups = new Map();
for (const entry of registry) {
  if (entry.logo?.hash) {
    const list = sharedArtGroups.get(entry.logo.hash) || [];
    list.push(entry.slug);
    sharedArtGroups.set(entry.logo.hash, list);
  }
}
const sharedArtIssues = [...sharedArtGroups.entries()].filter(([, slugs]) => slugs.length > 1);

const lines = [];
lines.push('# Source inventory report');
lines.push('');
lines.push(`Generated by \`scripts/build-registry.mjs\`. Source files are never modified by this script.`);
lines.push('');
lines.push(`- Logo source folder: \`WEBP YONO LOGO/\` — **${diskFiles.length} files on disk**`);
lines.push(`- Keyword workbook: \`Yono_Jeeto_Keyword_Map_2026.xlsx\` — **${appSheet.length} app rows**, **${blogSheet.length} blog opportunity rows**`);
lines.push(`- Distinct verified app registry entries produced: **${registry.length}**`);
lines.push(`- Logo files classified as exact/visual duplicates (excluded from the registry): **${duplicates.length}**`);
lines.push(`- Logo files classified as a secondary "alt-art" variant of an existing app: **${[...altArtBySlug.values()].length}**`);
lines.push('');
lines.push('## Duplicate / excluded logo files');
lines.push('');
lines.push('| File | Canonical slug | Duplicate of | Note |');
lines.push('|---|---|---|---|');
for (const d of duplicates) {
  lines.push(`| \`${d.file}\` | ${d.slug} | \`${d.duplicateOf}\` | ${d.note || ''} |`);
}
lines.push('');
lines.push('## Alt-art (secondary, non-primary) logo variants');
lines.push('');
lines.push('| File | Slug | Note |');
lines.push('|---|---|---|');
for (const a of altArtBySlug.values()) {
  lines.push(`| \`${a.file}\` | ${a.slug} | ${a.note || ''} |`);
}
lines.push('');
lines.push('## Apps whose logo artwork is byte-identical to another app (unresolved ambiguity)');
lines.push('');
if (sharedArtIssues.length === 0) {
  lines.push('None.');
} else {
  for (const [hash, slugs] of sharedArtIssues) {
    lines.push(`- Hash \`${hash}\`: ${slugs.map((s) => `\`${s}\``).join(', ')} currently render the same source artwork. These are kept as separate registry entries (the workbook treats them as separate apps) but **cannot be visually distinguished** until distinct logos are supplied.`);
  }
}
lines.push('');
lines.push('## Files present on disk but not referenced by logo-file-map.json');
lines.push('');
lines.push(unmappedOnDisk.length ? unmappedOnDisk.map((f) => `- \`${f}\``).join('\n') : 'None — all 65 files on disk are accounted for.');
lines.push('');
lines.push('## Mapped files missing from disk');
lines.push('');
lines.push(missingOnDisk.length ? missingOnDisk.map((m) => `- \`${m.file}\` (expected for slug ${m.slug})`).join('\n') : 'None.');
lines.push('');
lines.push('## Full app registry (slug, category, logo source, identity status, download status, content status)');
lines.push('');
lines.push('| Slug | App name (workbook) | Category | Logo source file | Identity status | Content status | Download status |');
lines.push('|---|---|---|---|---|---|---|');
for (const r of registry) {
  lines.push(`| ${r.slug} | ${r.rawAppName} | ${r.category} | \`${r.logo?.sourceFile ?? 'MISSING'}\` | ${r.identity.status} | ${r.content.status} | ${r.download.status} |`);
}
lines.push('');
lines.push('## Notes');
lines.push('');
lines.push('- The workbook marks every row\'s "Identity status" as either "Research pending" or "Verify brand identity" — **no app in this workbook has an independently verified identity yet.** All 60 registry entries therefore start as `content.status = "draft"` and `download.status = "unverified"`, which excludes them from the sitemap and from indexable rendering until an editor promotes them after real verification.');
lines.push('- `714x672.png` is a WordPress-style dimension filename whose actual pixel size (536x504) does not even match its own name; it was identified as the VIP Rummy logo purely by manual visual inspection, not by filename.');
lines.push('- `MAIN LOGO 1024px.png` had no identity clue in its filename; manual visual inspection identified it as a high-resolution "JAIHO 777" icon, matching the smaller `Jahio 777.webp` (note the filename typo "Jahio") already present as a lower-resolution alt-art variant.');
lines.push('- `aelorbg65owsgr1pvyv2.webp` and `at9zwghcmujmrj8fze1h.webp` are Cloudinary-style random export names; visual inspection confirmed they are re-compressed duplicates of `Top Rummy.webp` and `Love Rummy.webp` respectively (different sha1 due to re-encoding, identical artwork).');
lines.push('- The brief flagged possible "Top Rummy or Love Rummy hash-filename variants" as a risk to review — this is exactly what the two files above turned out to be; they were merged as duplicates rather than treated as new apps.');
lines.push('- `Yono Games.webp`, `Yono Rummy.webp`, and `Yono Slots.webp` are byte-identical (same sha1): the source material currently has only one generic placeholder logo shared across three different workbook rows. They remain three separate registry/content entries (matching the workbook), but cannot be told apart visually until the owner supplies distinct artwork.');
lines.push('- Three additional PNG files exist at the project root (not inside `WEBP YONO LOGO/`): two are the actual "YONO JEETO" brand mark (used for the site header/favicon) and one (`yonolink-is-jaiho-play-a-yono-game.png`) is a third-party reference screenshot used only as visual inspiration, never shipped in production output.');
lines.push('- `Domains alternative.xlsx` (project root) is a list of candidate domain names for the brand; it is not referenced by the build and is out of scope for this implementation brief, which fixes the production domain to `https://yonojeetogame.com/`.');
lines.push('');

writeFileSync(OUT_REPORT, lines.join('\n'));

console.log(`Registry written: ${OUT_REGISTRY} (${registry.length} apps)`);
console.log(`Report written: ${OUT_REPORT}`);
if (unmappedOnDisk.length) console.warn('WARNING unmapped files on disk:', unmappedOnDisk);
if (missingOnDisk.length) console.warn('WARNING mapped files missing on disk:', missingOnDisk);
