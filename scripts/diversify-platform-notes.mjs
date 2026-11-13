#!/usr/bin/env node
// One-off remediation: platformNotes was reused near-verbatim across all 60
// files. Rotates through a handful of equivalent phrasings of the same
// honest status fact (no app-specific requirements are established).
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');

const VARIANTS = [
  "Specific Android version, storage, and permission requirements for this listing aren't established yet. Check the requirements shown on the Play Store listing you install from before proceeding.",
  "Android version, storage size, and permission requirements haven't been independently confirmed for this listing. Always check the specifics shown on the actual Play Store page before installing.",
  "No verified system requirements — Android version, storage, permissions — are on file for this specific listing. Review what's shown on the Play Store page you're installing from first.",
  "System requirements for this exact listing aren't confirmed yet: minimum Android version, storage footprint, and requested permissions all vary by source. Check them directly on the Play Store page before you install.",
  "This listing's Android version, storage, and permission requirements haven't been independently verified. Treat the figures shown on whichever Play Store page you install from as the only reliable source.",
];

function hashSlug(slug) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return h;
}

const files = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;

for (const file of files) {
  const slug = file.replace(/\.md$/, '');
  const filePath = path.join(APPS_DIR, file);
  const raw = readFileSync(filePath, 'utf-8');
  const regex = /^platformNotes:\s*"(?:[^"\\]|\\.)*"\s*$/m;
  if (!regex.test(raw)) continue;
  const variant = VARIANTS[hashSlug(slug) % VARIANTS.length];
  const updated = raw.replace(regex, `platformNotes: ${JSON.stringify(variant)}`);
  writeFileSync(filePath, updated);
  changed++;
}

console.log(`Diversified platformNotes in ${changed} files.`);
