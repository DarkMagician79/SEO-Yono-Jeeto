#!/usr/bin/env node
/**
 * One-off remediation (not part of the regular pipeline): the "About"
 * section's second paragraph — "This page is a practical guide to ...
 * see Safety & security below." — was copied near-verbatim across 57 of
 * 60 app files from the original pilot pattern, another instance of the
 * "no reused paragraphs" rule being violated. The pointer to Safety &
 * security is already covered by the (now-diversified) leadAnswer, so
 * this line is pure redundant boilerplate — removed outright rather than
 * rewritten, since cutting formulaic filler is better than mechanically
 * varying it a second time.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');

const LINE_REGEX = /^This page is a practical guide to .*see Safety & security below\.\s*$\n?\n?/m;

const files = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
let changed = 0;

for (const file of files) {
  const filePath = path.join(APPS_DIR, file);
  const raw = readFileSync(filePath, 'utf-8');
  if (!LINE_REGEX.test(raw)) continue;
  const updated = raw.replace(LINE_REGEX, '');
  writeFileSync(filePath, updated);
  changed++;
}

console.log(`Removed boilerplate transition paragraph from ${changed} files.`);
