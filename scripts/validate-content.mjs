#!/usr/bin/env node
/**
 * Content quality gate. Does not fail the build on its own (run via
 * `npm run validate:content`), but prints every issue it finds and exits
 * non-zero if any PUBLISHED page has a disqualifying problem, so CI can
 * treat that as a hard failure while leaving drafts free to be rough.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFrontmatter, wordCount } from './lib/frontmatter.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const APPS_DIR = path.join(ROOT, 'src/content/apps');
const BLOG_DIR = path.join(ROOT, 'src/content/blog');
const REGISTRY_PATH = path.join(ROOT, 'src/data/app-registry.json');

const registry = JSON.parse(readFileSync(REGISTRY_PATH, 'utf-8'));
const registryBySlug = new Map(registry.map((r) => [r.slug, r]));

const issues = []; // { severity: 'error' | 'warn', message }

function flag(severity, message) {
  issues.push({ severity, message });
}

// ---- Apps -----------------------------------------------------------
const appFiles = readdirSync(APPS_DIR).filter((f) => f.endsWith('.md'));
const seenSlugs = new Set();
const seenLeadAnswers = new Map(); // text -> [slugs] (non-draft only)
const seenSeoDescriptions = new Map();

for (const file of appFiles) {
  const { data } = readFrontmatter(path.join(APPS_DIR, file));
  const slug = data.slug || file.replace(/\.md$/, '');

  if (seenSlugs.has(slug)) flag('error', `Duplicate app slug: ${slug}`);
  seenSlugs.add(slug);

  const reg = registryBySlug.get(slug);
  if (!reg) {
    flag('error', `App "${slug}" has content but no app-registry.json entry (orphaned content file).`);
    continue;
  }
  if (!reg.logo) flag('error', `App "${slug}" has no logo mapped in the registry.`);
  if (!reg.download || !reg.download.status) flag('error', `App "${slug}" has no download status in the registry.`);

  const status = data.status;
  if (status !== 'draft') {
    const lead = data.leadAnswer || '';
    if (lead) {
      const list = seenLeadAnswers.get(lead) || [];
      list.push(slug);
      seenLeadAnswers.set(lead, list);
    }
    const desc = data.seoDescription || '';
    if (desc) {
      const list = seenSeoDescriptions.get(desc) || [];
      list.push(slug);
      seenSeoDescriptions.set(desc, list);
    }
    if (wordCount(lead) < 25) {
      flag('error', `App "${slug}" (status: ${status}) has a thin leadAnswer (${wordCount(lead)} words) — not enough for a non-draft page.`);
    }
  }

  if (status === 'published') {
    const hasResearchRefs = data.researchRefs && data.researchRefs !== '[]' && data.researchRefs !== '';
    if (!hasResearchRefs) {
      flag('error', `App "${slug}" is marked published but has no researchRefs recorded (no cited evidence).`);
    }
    if (!data.verifiedAt) {
      flag('error', `App "${slug}" is marked published but has no verifiedAt date.`);
    }
  }
}

for (const [text, slugs] of seenLeadAnswers) {
  if (slugs.length > 1) {
    flag('error', `Identical leadAnswer text reused across non-draft apps: ${slugs.join(', ')} — "${text.slice(0, 80)}..."`);
  }
}
for (const [text, slugs] of seenSeoDescriptions) {
  if (slugs.length > 1) {
    flag('error', `Identical seoDescription reused across non-draft apps: ${slugs.join(', ')} — "${text.slice(0, 80)}..."`);
  }
}

// ---- Blog -------------------------------------------------------------
const blogFiles = readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
const seenBlogTitles = new Map();

for (const file of blogFiles) {
  const slug = file.replace(/\.md$/, '');
  const { data, body } = readFrontmatter(path.join(BLOG_DIR, file));

  const title = data.title || '';
  if (title) {
    const list = seenBlogTitles.get(title) || [];
    list.push(slug);
    seenBlogTitles.set(title, list);
  }

  if (data.status === 'published') {
    const words = wordCount(body);
    if (words < 150) {
      flag('error', `Blog post "${slug}" is marked published but body is thin (${words} words).`);
    }
    if (!data.publishDate) {
      flag('error', `Blog post "${slug}" is marked published but has no publishDate.`);
    }
  }
}

for (const [title, slugs] of seenBlogTitles) {
  if (slugs.length > 1) flag('error', `Duplicate blog title "${title}": ${slugs.join(', ')}`);
}

// ---- Report -------------------------------------------------------------
const errors = issues.filter((i) => i.severity === 'error');
const warnings = issues.filter((i) => i.severity === 'warn');

console.log(`Content validation: ${appFiles.length} app files, ${blogFiles.length} blog files checked.`);
for (const issue of issues) {
  console.log(`[${issue.severity.toUpperCase()}] ${issue.message}`);
}
console.log(`\n${errors.length} error(s), ${warnings.length} warning(s).`);

if (errors.length > 0) {
  process.exitCode = 1;
}
