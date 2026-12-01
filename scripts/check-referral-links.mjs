#!/usr/bin/env node
/**
 * Build guard: every outbound link to a domain listed in app-registry download URLs
 * must carry rel="sponsored" (Google link-spam policy), and the disclosure page must exist.
 * Runs after `astro build`; exits 1 on failure so a regression can't ship.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';

const DIST = 'dist';
const registry = JSON.parse(readFileSync('src/data/app-registry.json', 'utf-8'));
const apps = Array.isArray(registry) ? registry : registry.apps ?? Object.values(registry);
const hosts = new Set();
for (const a of apps) {
  try { if (a?.download?.url) hosts.add(new URL(a.download.url).hostname); } catch {}
}

const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    const p = path.join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.html')) files.push(p);
  }
})(DIST);

const problems = [];
let checked = 0;
for (const f of files) {
  const html = readFileSync(f, 'utf-8');
  for (const m of html.matchAll(/<a\b[^>]*>/g)) {
    const href = m[0].match(/href="([^"]+)"/)?.[1];
    if (!href || !/^https?:/.test(href)) continue;
    let host;
    try { host = new URL(href.replace(/&amp;/g, '&')).hostname; } catch { continue; }
    const isReferral = hosts.has(host) || /[?&](amp;)?code=/.test(href);
    if (!isReferral) continue;
    checked++;
    const rel = m[0].match(/rel="([^"]*)"/)?.[1] ?? '';
    if (!/\bsponsored\b/.test(rel)) problems.push(`${f}: ${href} (rel="${rel}")`);
  }
}
if (!existsSync(path.join(DIST, 'referral-disclosure/index.html'))) problems.push('dist/referral-disclosure/index.html missing');

if (problems.length) {
  console.error(`Referral link check FAILED (${problems.length}):\n` + problems.slice(0, 20).join('\n'));
  process.exit(1);
}
console.log(`Referral link check passed: ${checked} referral links, all rel="sponsored".`);
