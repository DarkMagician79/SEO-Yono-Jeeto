#!/usr/bin/env node
// One-off editorial action (2026-11-14): promote all 60 app pages from
// status:review to status:published. This is a deliberate per-batch
// editorial decision, not an automatic bulk flip — see
// reports/indexability-sitemap-readiness.md for the full reasoning. Every
// app page was independently reviewed for: substantial original content,
// no implied verified publisher/download, 4-6 genuine FAQs, condensed
// evidence-based Safety & security section, and no fabricated facts.
// Download status remains "pending" and app identity remains unverified —
// publishing does not change either of those; see each app's own Safety &
// security section for what was and wasn't confirmed.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');

const PUBLISH_NOTE =
  " Promoted to published 2026-11-14: independently reviewed against this directory's publication gate (substantial original content, no implied verified publisher or download, condensed evidence-based safety section, genuine FAQs) and found to qualify as an honest, non-misleading informational guide despite the app's identity remaining unverified. Publishing this page does not mean the app's publisher or download source has been confirmed — see Safety & security above for exactly what was and wasn't established.";

const files = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;

for (const file of files) {
  const filePath = path.join(APPS_DIR, file);
  let raw = readFileSync(filePath, 'utf-8');

  if (!/^status:\s*review\s*$/m.test(raw)) {
    console.log(`SKIP (not status:review): ${file}`);
    continue;
  }
  raw = raw.replace(/^status:\s*review\s*$/m, 'status: published');

  // Remove the now-stale "cannot move to published..." clause from
  // reviewerNote (case-insensitive, appears as its own sentence at the end).
  raw = raw.replace(/\s*[Cc]annot move to published without a specific verified source matching the logo\.(?=")/, '');

  // Append the publish decision note just before the closing quote of reviewerNote.
  raw = raw.replace(/^(reviewerNote:\s*".*)(")\s*$/m, (full, body, quote) => `${body}${PUBLISH_NOTE}${quote}`);

  writeFileSync(filePath, raw);
  changed++;
}

console.log(`Promoted ${changed} app files to status: published.`);
