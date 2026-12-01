#!/usr/bin/env node
/**
 * Read-only Search Console forensic pull for the Nov 2026 visibility drop.
 * Reuses the git-ignored OAuth refresh token written by scripts/search-console-report.mjs
 * (run `npm run seo:gsc` first if the token has expired).
 * Writes raw JSON to seo-recovery/data/.
 *
 *   node seo-recovery/scripts/gsc-forensics.mjs            # analytics + sitemaps
 *   node seo-recovery/scripts/gsc-forensics.mjs --inspect  # also URL Inspection for every sitemap URL
 */
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(ROOT, 'seo-recovery/data');
mkdirSync(OUT, { recursive: true });
const SITE = 'https://yonojeetogame.com/';
const siteEnc = encodeURIComponent(SITE);
const START = process.env.START || '2026-10-01';
const END = process.env.END || new Date().toISOString().slice(0, 10);

const secretFile = readdirSync(ROOT).find((f) => /^client_secret_.*\.json$/.test(f));
const c = JSON.parse(readFileSync(path.join(ROOT, secretFile), 'utf-8'));
const client = c.installed ?? c.web;
const { refresh_token } = JSON.parse(readFileSync(path.join(ROOT, 'google-token.json'), 'utf-8'));

const tokRes = await fetch('https://oauth2.googleapis.com/token', {
  method: 'POST',
  headers: { 'content-type': 'application/x-www-form-urlencoded' },
  body: new URLSearchParams({ refresh_token, client_id: client.client_id, client_secret: client.client_secret, grant_type: 'refresh_token' }),
});
const tok = await tokRes.json();
if (!tokRes.ok) {
  console.error('Token refresh failed — run `npm run seo:gsc` to sign in again.', tok);
  process.exit(2);
}
const token = tok.access_token;

async function api(url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { error: res.status, detail: json };
  return json;
}
const sa = (body) =>
  api(`https://www.googleapis.com/webmasters/v3/sites/${siteEnc}/searchAnalytics/query`, {
    startDate: START, endDate: END, dataState: 'all', rowLimit: 25000, ...body,
  });
const save = (name, data) => writeFileSync(path.join(OUT, name), JSON.stringify(data, null, 2));

const out = {};
out.sites = await api('https://www.googleapis.com/webmasters/v3/sites');
out.total = await sa({});
out.daily = await sa({ dimensions: ['date'] });
out.dailyHourly = await sa({ dimensions: ['hour'], dataState: 'hourly_all', startDate: '2026-11-18', endDate: END });
out.datePage = await sa({ dimensions: ['date', 'page'] });
out.dateQuery = await sa({ dimensions: ['date', 'query'] });
out.pageQuery = await sa({ dimensions: ['page', 'query'] });
out.dateCountry = await sa({ dimensions: ['date', 'country'] });
out.dateDevice = await sa({ dimensions: ['date', 'device'] });
out.appearance = await sa({ dimensions: ['searchAppearance'] });
for (const type of ['image', 'video', 'news', 'discover', 'googleNews']) {
  out[`type_${type}`] = await sa({ type, dimensions: ['date'] });
}
out.sitemaps = await api(`https://www.googleapis.com/webmasters/v3/sites/${siteEnc}/sitemaps`);
save('gsc-raw.json', { generated: new Date().toISOString(), range: [START, END], ...out });
console.log('daily:', JSON.stringify((out.daily.rows ?? []).map((r) => [r.keys[0], r.clicks, r.impressions, +r.position.toFixed(1)])));

if (process.argv.includes('--inspect')) {
  const xml = await (await fetch('https://yonojeetogame.com/sitemap-0.xml')).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const extra = ['bet-213', 'ind-bingo', 'yes-spin', 'yn-777', 'rummy77', '777game'].map((s) => `${SITE}${s}/`);
  const results = [];
  for (const u of [...urls, ...extra]) {
    const r = await api('https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', { inspectionUrl: u, siteUrl: SITE });
    const s = r.inspectionResult?.indexStatusResult ?? {};
    results.push({
      url: u,
      error: r.error ? JSON.stringify(r.detail).slice(0, 200) : undefined,
      verdict: s.verdict, coverageState: s.coverageState, robotsTxtState: s.robotsTxtState,
      indexingState: s.indexingState, pageFetchState: s.pageFetchState, lastCrawlTime: s.lastCrawlTime,
      crawledAs: s.crawledAs, googleCanonical: s.googleCanonical, userCanonical: s.userCanonical,
      referringUrls: s.referringUrls, sitemap: s.sitemap,
      mobile: r.inspectionResult?.mobileUsabilityResult?.verdict,
      richResults: r.inspectionResult?.richResultsResult?.verdict,
    });
    process.stdout.write('.');
  }
  save('url-inspection.json', { generated: new Date().toISOString(), results });
  const tally = {};
  for (const r of results) tally[r.coverageState ?? r.error ?? 'n/a'] = (tally[r.coverageState ?? r.error ?? 'n/a'] ?? 0) + 1;
  console.log('\ninspection:', results.length, tally);
}
