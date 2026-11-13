#!/usr/bin/env node
/**
 * Generates one draft content/apps/<slug>.md per registry entry, if it does
 * not already exist. Never overwrites a file an editor has started writing
 * (re-run safely after adding new apps to the workbook).
 *
 * Every generated file starts life as status: draft — a development preview
 * only. Promoting an app to "review" or "published" is a manual editorial
 * act that must follow real research (see reports/app-page-readiness.csv).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const REGISTRY_PATH = path.join(ROOT, 'src/data/app-registry.json');
const OUT_DIR = path.join(ROOT, 'src/content/apps');

mkdirSync(OUT_DIR, { recursive: true });

const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf-8'));

function yaml(value) {
  return JSON.stringify(value);
}

let created = 0;
let skipped = 0;

for (const app of registry) {
  const filePath = path.join(OUT_DIR, `${app.slug}.md`);
  if (existsSync(filePath)) {
    skipped++;
    continue;
  }

  const relatedApps = registry
    .filter((a) => a.slug !== app.slug && a.category === app.category)
    .slice(0, 4)
    .map((a) => a.slug);

  const frontmatter = [
    '---',
    `slug: ${yaml(app.slug)}`,
    `appName: ${yaml(app.appName)}`,
    `aliases: []`,
    `category: ${yaml(app.category)}`,
    `status: draft`,
    `leadAnswer: ${yaml(
      `${app.appName} is listed in the YONO JEETO directory under the ${app.category} category, sourced from the project's app-logo inventory and keyword workbook. Independent, app-specific research (developer identity, real feature set, Android availability, official source) has not been completed yet, so this detail page is a development preview only and is not published or indexed.`
    )}`,
    `features: []`,
    `safetyNotes: ${yaml(
      'No app-specific safety or source information has been verified for this listing yet. As a general rule, only install Android apps from a source you can independently confirm is the developer\'s own site or an official app store listing, check requested permissions before installing, and never enter payment or account details on a page you reached from an unverified link.'
    )}`,
    'faqs:',
    `  - question: ${yaml(`Is ${app.appName} independently verified by YONO JEETO?`)}`,
    `    answer: ${yaml(
      'Not yet. This page exists so the URL and layout are ready, but no editor has independently verified this app\'s identity, features, or official download source. Treat every fact on this draft as unconfirmed.'
    )}`,
    `relatedApps: ${JSON.stringify(relatedApps)}`,
    'researchRefs: []',
    `reviewerNote: ${yaml(
      'Auto-generated draft from scripts/generate-app-content.mjs using src/data/app-registry.json. No independent research has been performed. Do not promote to "review" or "published" without real verified facts, a cited source, and unique editorial writing.'
    )}`,
    `seoTitle: ${yaml(`${app.appName} — YONO JEETO Directory (Draft)`)}`,
    `seoDescription: ${yaml(`Draft directory entry for ${app.appName}. Not yet published or indexed pending independent research.`)}`,
    '---',
    '',
    `This is an unpublished development preview for **${app.appName}**. It exists so the route, layout, and data plumbing work end-to-end, but no one has independently verified this app yet.`,
    '',
  ].join('\n');

  writeFileSync(filePath, frontmatter);
  created++;
}

console.log(`Generated ${created} new draft app content files, skipped ${skipped} existing files.`);
