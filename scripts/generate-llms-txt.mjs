#!/usr/bin/env node
/**
 * Generates public/llms.txt — a curated, truthful list of links to PUBLISHED
 * pages only. This is optional discovery documentation, not a ranking
 * factor and not a substitute for robots.txt/sitemap.xml. Run before
 * `astro build` so the static file is included in `public/`.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE_URL = 'https://yonojeetogame.com';

function parseFrontmatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, rawValue] = m;
    let value = rawValue.trim();
    if (value.startsWith('"') && value.endsWith('"')) value = JSON.parse(value);
    data[key] = value;
  }
  return data;
}

function collectPublished(dir, urlPrefix, slugFromFilename) {
  const out = [];
  let files = [];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.md'));
  } catch {
    return out;
  }
  for (const file of files) {
    const raw = readFileSync(path.join(dir, file), 'utf-8');
    const data = parseFrontmatter(raw);
    if (data.status !== 'published' || String(data.noindex) === 'true') continue;
    const slug = slugFromFilename ? file.replace(/\.md$/, '') : data.slug;
    out.push({
      title: data.title || data.appName || slug,
      description: data.seoDescription || data.description || '',
      url: `${SITE_URL}${urlPrefix}${slug}/`,
    });
  }
  return out;
}

const apps = collectPublished(path.join(ROOT, 'src/content/apps'), '/', false);
const posts = collectPublished(path.join(ROOT, 'src/content/blog'), '/blog/', true);

const lines = [];
lines.push('# YONO JEETO');
lines.push('');
lines.push('> Plain-language rules for 13-card Indian Rummy and Teen Patti, Android install help and app-safety checks, plus a reference list of Yono-style apps. Not affiliated with any app developer, publisher, or bank.');
lines.push('');
lines.push('This file is optional discovery documentation for AI crawlers/assistants. It is NOT a Google ranking factor and is not a substitute for robots.txt or sitemap.xml. It lists published pages only. Being listed does not mean an app, its developer or its download site has been verified: each app page states what was and was not independently confirmed, and every Download link is an unverified referral link.');
lines.push('');

if (apps.length > 0) {
  lines.push('## App directory');
  lines.push('');
  for (const app of apps) {
    lines.push(`- [${app.title}](${app.url}): ${app.description}`);
  }
  lines.push('');
} else {
  lines.push('## App directory');
  lines.push('');
  lines.push('No app listings have completed independent verification yet. See the homepage directory for current draft status.');
  lines.push('');
}

if (posts.length > 0) {
  lines.push('## Guides & blog');
  lines.push('');
  for (const post of posts) {
    lines.push(`- [${post.title}](${post.url}): ${post.description}`);
  }
  lines.push('');
}

writeFileSync(path.join(ROOT, 'public/llms.txt'), lines.join('\n'));
console.log(`llms.txt written with ${apps.length} app(s) and ${posts.length} post(s).`);
