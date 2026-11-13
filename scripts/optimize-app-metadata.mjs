#!/usr/bin/env node
// One-off remediation: retune every app's seoTitle (~50-60 chars) and
// seoDescription (~140-160 chars) to the new site-wide targets, without
// changing what the titles/descriptions actually claim — same app name,
// same category framing, same "download status pending" honesty.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');

const SUFFIX = ' | YONO JEETO';
const TARGET = 57;
const MAX = 60;
const HARD_MAX = 65;

// Category-appropriate hook phrases, shortest to longest, so the generator
// can pick whichever fits the per-app character budget best.
const HOOKS = {
  Rummy: ['Rules & Download', 'Game Guide & Download', 'Rules, Features & Download', 'Gameplay, Rules & Download Info', 'Features, Game Guide & Download Info'],
  Slots: ['Guide & Download', 'Slot Guide & Download', 'Features & Download Info', 'Gameplay Guide & Download Info', 'Overview, Features & Download Info'],
  Spin: ['Guide & Download', 'Spin Guide & Download', 'Features & Download Info', 'Gameplay Guide & Download Info', 'Overview, Features & Download Info'],
  Bingo: ['Rules & Download', 'Game Guide & Download', 'Rules, Features & Download', 'Gameplay Guide & Download Info'],
  'Teen Patti': ['Rules & Download', 'Teen Patti Rules & Download', 'Hand Rankings & Download Info', 'Rules, Hands & Download Info'],
  Arcade: ['Guide & Download', 'Game Hub Guide & Download', 'Overview & Download Info', 'Game Hub Overview & Download Info'],
  Ludo: ['Guide & Download', 'Game Guide & Download', 'Rules, Features & Download'],
  Other: ['Overview & Download', 'App Overview & Download Info', 'Overview & Download Status'],
};

function bestTitle(appName, category) {
  const hooks = HOOKS[category] || HOOKS.Other;
  let best = null;
  for (const hook of hooks) {
    const title = `${appName} – ${hook}${SUFFIX}`;
    const len = title.length;
    if (best === null) { best = { title, len }; continue; }
    const curDist = Math.abs(best.len - TARGET);
    const newDist = Math.abs(len - TARGET);
    // Prefer candidates within MAX; among those, closest to TARGET.
    const bestOk = best.len <= MAX;
    const newOk = len <= MAX;
    if (newOk && !bestOk) { best = { title, len }; continue; }
    if (newOk === bestOk && newDist < curDist) { best = { title, len }; continue; }
  }
  // If nothing fits MAX, fall back to the shortest hook even if it exceeds HARD_MAX slightly less than others.
  if (best.len > MAX) {
    const shortest = hooks[0];
    const title = `${appName} – ${shortest}${SUFFIX}`;
    if (title.length < best.len) best = { title, len: title.length };
  }
  return best.title;
}

function extendDescription(existing, appName, category) {
  const desc = existing;
  if (desc.length >= 140 && desc.length <= 160) return desc;
  if (desc.length > 160) return desc; // none currently exceed 160

  // Extension phrases of varying length, so the generator can pick whichever
  // lands the total closest to the 140-160 target for this specific
  // description's current length.
  const extensions = [
    ' See FAQs below.',
    ' Read the FAQs below.',
    ` See related ${category} apps below.`,
    ' Related apps and FAQs are below.',
    ` See FAQs and related ${category} apps below.`,
    ` Read the FAQs and safety notes below.`,
    ` See FAQs, safety notes, and related ${category} apps below.`,
    ` Read FAQs, safety notes, and related ${category} apps on YONO JEETO.`,
    ` Compare FAQs, safety notes, and related ${category} apps on YONO JEETO.`,
  ];

  let bestCandidate = null;
  let bestDist = Infinity;
  for (const ext of extensions) {
    const candidate = desc + ext;
    const len = candidate.length;
    if (len > 160) continue;
    const dist = len >= 140 ? Math.abs(len - 150) : (140 - len) + 20; // prefer in-range; penalize still-short
    if (dist < bestDist) { bestCandidate = candidate; bestDist = dist; }
  }
  return bestCandidate ?? desc;
}

function yamlString(v) {
  return JSON.stringify(v);
}

const files = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;
const report = [];

for (const file of files) {
  const filePath = path.join(APPS_DIR, file);
  let raw = readFileSync(filePath, 'utf-8');

  const appNameMatch = raw.match(/^appName:\s*"((?:[^"\\]|\\.)*)"/m);
  const categoryMatch = raw.match(/^category:\s*"((?:[^"\\]|\\.)*)"/m);
  const seoTitleMatch = raw.match(/^seoTitle:\s*"((?:[^"\\]|\\.)*)"\s*$/m);
  const seoDescMatch = raw.match(/^seoDescription:\s*"((?:[^"\\]|\\.)*)"\s*$/m);
  if (!appNameMatch || !categoryMatch || !seoTitleMatch || !seoDescMatch) {
    console.log(`SKIP (missing field): ${file}`);
    continue;
  }
  const appName = JSON.parse(`"${appNameMatch[1]}"`);
  const category = JSON.parse(`"${categoryMatch[1]}"`);
  const oldTitle = JSON.parse(`"${seoTitleMatch[1]}"`);
  const oldDesc = JSON.parse(`"${seoDescMatch[1]}"`);

  const newTitle = bestTitle(appName, category);
  const newDesc = extendDescription(oldDesc, appName, category);

  raw = raw.replace(/^seoTitle:\s*"(?:[^"\\]|\\.)*"\s*$/m, `seoTitle: ${yamlString(newTitle)}`);
  raw = raw.replace(/^seoDescription:\s*"(?:[^"\\]|\\.)*"\s*$/m, `seoDescription: ${yamlString(newDesc)}`);
  writeFileSync(filePath, raw);
  changed++;
  report.push({ slug: file.replace(/\.md$/, ''), oldTitle, newTitle, oldTitleLen: oldTitle.length, newTitleLen: newTitle.length, oldDesc, newDesc, oldDescLen: oldDesc.length, newDescLen: newDesc.length });
}

writeFileSync(path.join(ROOT, 'reports', 'app-metadata-before-after.json'), JSON.stringify(report, null, 2));
console.log(`Optimized seoTitle/seoDescription in ${changed} files. Report: reports/app-metadata-before-after.json`);

const titleOutOfRange = report.filter((r) => r.newTitleLen < 50 || r.newTitleLen > 60);
const descOutOfRange = report.filter((r) => r.newDescLen < 140 || r.newDescLen > 160);
console.log(`Titles still outside 50-60 after optimization: ${titleOutOfRange.length}`);
for (const r of titleOutOfRange) console.log(`  ${r.slug}: ${r.newTitleLen} chars — "${r.newTitle}"`);
console.log(`Descriptions still outside 140-160 after optimization: ${descOutOfRange.length}`);
for (const r of descOutOfRange) console.log(`  ${r.slug}: ${r.newDescLen} chars`);
