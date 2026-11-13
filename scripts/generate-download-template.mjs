#!/usr/bin/env node
/**
 * Generates Yono_Jeeto_Download_Links_Template.xlsx — a pre-filled workbook
 * (one row per registry app, slug/app name/category already populated) for
 * the site owner to fill in with independently verified download URLs.
 *
 * This never invents a URL. It only writes the column scaffolding; every
 * download_url cell starts blank.
 *
 * Workflow:
 *   1. Run this script (or just use the committed template file).
 *   2. Owner fills in columns, saves as Yono_Jeeto_Download_Links.xlsx at the project root.
 *   3. Run `npm run downloads:import` (scripts/import-download-urls.mjs).
 *   4. Run `npm run registry:build` to merge the verified data into app-registry.json.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import XLSX from 'xlsx';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const registry = JSON.parse(readFileSync(path.join(ROOT, 'src/data/app-registry.json'), 'utf-8'));

const rows = registry.map((app) => ({
  slug: app.slug,
  app_name: app.appName,
  category: app.category,
  download_url: '',
  download_status: '',
  source_type: '',
  source_evidence_url: '',
  verified_at: '',
  notes: '',
}));

const wb = XLSX.utils.book_new();

const dataSheet = XLSX.utils.json_to_sheet(rows, {
  header: ['slug', 'app_name', 'category', 'download_url', 'download_status', 'source_type', 'source_evidence_url', 'verified_at', 'notes'],
});
dataSheet['!cols'] = [
  { wch: 16 }, { wch: 20 }, { wch: 12 }, { wch: 45 }, { wch: 16 }, { wch: 18 }, { wch: 45 }, { wch: 12 }, { wch: 50 },
];
XLSX.utils.book_append_sheet(wb, dataSheet, 'Download Links');

const instructions = [
  { Column: 'slug', Instructions: 'DO NOT EDIT. Must exactly match the app slug in src/data/app-registry.json (this is pre-filled for every app).' },
  { Column: 'app_name', Instructions: 'Reference only, not imported. Helps you confirm you are editing the right row.' },
  { Column: 'category', Instructions: 'Reference only, not imported.' },
  { Column: 'download_url', Instructions: 'The exact URL you have independently checked. Leave blank if you have not verified one. Never a guess or a placeholder.' },
  { Column: 'download_status', Instructions: 'One of: verified | unverified | unavailable | removed. The download button on the site only becomes a live link when this is exactly "verified" AND download_url is filled in. Leave blank to default to "unverified" (no live button).' },
  { Column: 'source_type', Instructions: 'One of: official-site | official-store | authorized-source | unknown. What kind of destination download_url points to.' },
  { Column: 'source_evidence_url', Instructions: 'Optional. A page that helped you confirm this is the real, official source (can be the same as download_url, or a different confirming page such as a developer\'s own "official links" page).' },
  { Column: 'verified_at', Instructions: 'The date you personally checked this (YYYY-MM-DD). Leave blank if not verified.' },
  { Column: 'notes', Instructions: 'Optional free text — anything future editors should know (e.g. "redirects through a short link but resolves to the developer\'s own domain").' },
  { Column: '', Instructions: '' },
  { Column: 'IMPORTANT', Instructions: 'This import never invents or guesses a URL. Only rows with download_status exactly "verified" and a non-empty download_url will ever show a live Download button on the site. Everything else keeps showing "Link not verified" or "Download unavailable."' },
];
const infoSheet = XLSX.utils.json_to_sheet(instructions);
infoSheet['!cols'] = [{ wch: 20 }, { wch: 100 }];
XLSX.utils.book_append_sheet(wb, infoSheet, 'Instructions');

const outPath = path.join(ROOT, 'Yono_Jeeto_Download_Links_Template.xlsx');
writeFileSync(outPath, XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' }));
console.log(`Template written: ${outPath} (${rows.length} app rows)`);
