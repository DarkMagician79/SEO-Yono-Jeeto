#!/usr/bin/env node
/**
 * Reads Yono_Jeeto_Download_Links.xlsx (the owner-filled copy of
 * Yono_Jeeto_Download_Links_Template.xlsx), validates it, and writes
 * src/data/source/download-overrides.json — a stable, reproducible file
 * that scripts/build-registry.mjs merges into each app's `download` block.
 *
 * This script never invents, guesses, or auto-generates a URL. It only
 * transcribes exactly what is in the "download_url" column, and only ever
 * sets download_status to "verified" when the workbook cell says so
 * explicitly.
 *
 * If Yono_Jeeto_Download_Links.xlsx does not exist yet, this is a no-op
 * (logs and exits 0) so the rest of the pipeline keeps working before the
 * owner has supplied any URLs.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const WORKBOOK_PATH = path.join(ROOT, 'Yono_Jeeto_Download_Links.xlsx');
const REGISTRY_PATH = path.join(ROOT, 'src/data/app-registry.json');
const OUT_PATH = path.join(ROOT, 'src/data/source/download-overrides.json');
const REPORT_PATH = path.join(ROOT, 'reports/download-import-log.md');

const VALID_STATUSES = new Set(['verified', 'unverified', 'unavailable', 'removed']);
const VALID_SOURCE_TYPES = new Set(['official-site', 'official-store', 'authorized-source', 'unknown']);

if (!existsSync(WORKBOOK_PATH)) {
  console.log(`No ${path.basename(WORKBOOK_PATH)} found at project root — nothing to import.`);
  console.log(`Run "npm run downloads:template" to (re)generate a blank starting point, fill it in, save it as ${path.basename(WORKBOOK_PATH)}, then re-run this script.`);
  process.exit(0);
}

const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf-8'));
const validSlugs = new Set(registry.map((r) => r.slug));

const wb = XLSX.readFile(WORKBOOK_PATH);
const sheetName = wb.SheetNames.includes('Download Links') ? 'Download Links' : wb.SheetNames[0];
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: '' });

const overrides = {};
const issues = [];
let verifiedCount = 0;
let urlWithoutVerifiedStatus = 0;

function isPlausibleUrl(value) {
  try {
    const u = new URL(String(value));
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

for (const [i, row] of rows.entries()) {
  const rowNum = i + 2; // +1 for header, +1 for 0-index
  const slug = String(row.slug || '').trim();
  if (!slug) continue; // blank spacer row

  if (!validSlugs.has(slug)) {
    issues.push(`Row ${rowNum}: slug "${slug}" does not match any app in app-registry.json — skipped.`);
    continue;
  }

  const url = String(row.download_url || '').trim();
  let status = String(row.download_status || '').trim().toLowerCase();
  const sourceType = String(row.source_type || '').trim().toLowerCase();
  const evidenceUrl = String(row.source_evidence_url || '').trim();
  const verifiedAt = String(row.verified_at || '').trim();
  const notes = String(row.notes || '').trim();

  if (!url && !status && !sourceType && !evidenceUrl && !verifiedAt && !notes) continue; // fully blank row, nothing to import

  if (status && !VALID_STATUSES.has(status)) {
    issues.push(`Row ${rowNum} (${slug}): invalid download_status "${status}" — must be one of ${[...VALID_STATUSES].join(', ')}. Treated as "unverified".`);
    status = 'unverified';
  }
  if (!status) status = url ? 'unverified' : 'unverified';

  if (sourceType && !VALID_SOURCE_TYPES.has(sourceType)) {
    issues.push(`Row ${rowNum} (${slug}): invalid source_type "${sourceType}" — must be one of ${[...VALID_SOURCE_TYPES].join(', ')}. Treated as "unknown".`);
  }

  if (status === 'verified' && !url) {
    issues.push(`Row ${rowNum} (${slug}): download_status is "verified" but download_url is empty — downgraded to "unverified". A verified status requires an actual URL.`);
    status = 'unverified';
  }
  if (status === 'verified' && url && !isPlausibleUrl(url)) {
    issues.push(`Row ${rowNum} (${slug}): download_url "${url}" is not a valid http(s) URL — downgraded to "unverified".`);
    status = 'unverified';
  }
  if (url && status !== 'verified') {
    urlWithoutVerifiedStatus++;
  }
  if (status === 'verified' && url && isPlausibleUrl(url)) {
    verifiedCount++;
  }

  overrides[slug] = {
    url: url || null,
    status,
    sourceType: VALID_SOURCE_TYPES.has(sourceType) ? sourceType : 'unknown',
    sourceEvidenceUrl: evidenceUrl || null,
    verifiedAt: status === 'verified' ? (verifiedAt || null) : null,
    notes: notes || null,
  };
}

mkdirSync(path.dirname(OUT_PATH), { recursive: true });
writeFileSync(OUT_PATH, JSON.stringify(overrides, null, 2) + '\n');

mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
const reportLines = [
  '# Download link import log',
  '',
  `Source workbook: \`${path.basename(WORKBOOK_PATH)}\` (sheet "${sheetName}")`,
  `Imported at: ${new Date().toISOString()}`,
  '',
  `- Rows with a usable slug: ${Object.keys(overrides).length}`,
  `- Rows resulting in \`status: "verified"\`: **${verifiedCount}**`,
  `- Rows with a URL but a non-"verified" status (left as-is, no live button): ${urlWithoutVerifiedStatus}`,
  `- Issues found: ${issues.length}`,
  '',
  issues.length ? '## Issues' : '',
  issues.length ? '' : '',
  ...issues.map((i) => `- ${i}`),
  '',
  'Run `npm run registry:build` next to merge this into `src/data/app-registry.json`.',
  '',
];
writeFileSync(REPORT_PATH, reportLines.filter((l) => l !== undefined).join('\n'));

console.log(`Wrote ${OUT_PATH} (${Object.keys(overrides).length} apps, ${verifiedCount} verified).`);
console.log(`Wrote ${REPORT_PATH}`);
if (issues.length) {
  console.warn(`${issues.length} issue(s) found — see reports/download-import-log.md`);
}
