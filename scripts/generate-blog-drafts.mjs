#!/usr/bin/env node
/**
 * Seeds draft editorial-assignment stubs for every Blog Opportunities row
 * that does not already have a hand-written article in src/content/blog/.
 * These are intentionally NOT full articles — they are placeholders marking
 * a real future assignment, per the brief: "set up candidate topics as
 * draft editorial assignments, not dozens of automatically published
 * generic posts."
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OPPS_PATH = path.join(ROOT, 'src/data/source/blog-opportunities.json');
const OUT_DIR = path.join(ROOT, 'src/content/blog');
mkdirSync(OUT_DIR, { recursive: true });

const opportunities = JSON.parse(readFileSync(OPPS_PATH, 'utf-8'));

function slugFromUrl(url) {
  return String(url).replace(/^\/blog\//, '').replace(/\/$/, '');
}
function yaml(v) {
  return JSON.stringify(v);
}

let created = 0;
let skipped = 0;

for (const opp of opportunities) {
  const slug = slugFromUrl(opp['Proposed URL']);
  const filePath = path.join(OUT_DIR, `${slug}.md`);
  if (existsSync(filePath)) {
    skipped++;
    continue;
  }
  const frontmatter = [
    '---',
    `title: ${yaml(opp['Supporting article idea'])}`,
    `description: ${yaml(`Draft editorial assignment: ${opp['Search intent']} article targeting "${opp['Initial keyword hypothesis']}".`)}`,
    `status: draft`,
    `category: ${yaml(opp['Search intent'] || 'General')}`,
    `author: "YONO JEETO editorial team"`,
    `relatedApps: []`,
    `seoTitle: ${yaml(opp['Supporting article idea'])}`,
    `seoDescription: ${yaml(`Draft — not yet published. ${opp['Originality requirement'] || ''}`)}`,
    '---',
    '',
    `**Editorial assignment — not yet written.**`,
    '',
    `- Keyword hypothesis: ${opp['Initial keyword hypothesis'] || 'n/a'}`,
    `- Search intent: ${opp['Search intent'] || 'n/a'}`,
    `- Planned internal link target: ${opp['Link target'] || 'n/a'}`,
    `- Originality requirement: ${opp['Originality requirement'] || 'n/a'}`,
    '',
    'This stub exists so the taxonomy and routing are ready. The article itself has not been researched or written, so it is excluded from the sitemap and from indexable rendering until an editor completes it and promotes `status` to `published`.',
    '',
  ].join('\n');
  writeFileSync(filePath, frontmatter);
  created++;
}

console.log(`Generated ${created} draft blog stubs, skipped ${skipped} existing files.`);
