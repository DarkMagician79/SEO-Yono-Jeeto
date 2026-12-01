// Builds affected-pages.csv and affected-keywords.csv from data/gsc-raw.json + data/url-inspection.json
import { readFileSync, writeFileSync } from 'node:fs';
const g = JSON.parse(readFileSync('seo-recovery/data/gsc-raw.json'));
const ins = JSON.parse(readFileSync('seo-recovery/data/url-inspection.json')).results;
const CUT = '2026-11-21';
const deleted = /\/(bet-213|ind-bingo|yes-spin|yn-777|rummy77|777game)\/$/;
const q = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`;
const agg = (rows, keyIdx) => { const m = {}; for (const r of rows) { const pre = r.keys[0] < CUT; const k = r.keys[keyIdx]; const o = (m[k] ??= { preI: 0, preC: 0, preP: 0, postI: 0, postC: 0, postP: 0 }); if (pre) { o.preI += r.impressions; o.preC += r.clicks; o.preP += r.position * r.impressions; } else { o.postI += r.impressions; o.postC += r.clicks; o.postP += r.position * r.impressions; } } return m; };
const pages = agg(g.datePage.rows ?? [], 1);
const L = ['url,pre_impr_nov13_20,pre_clicks,pre_avg_pos,post_impr_nov21_30,post_clicks,post_avg_pos,coverage,last_crawl,google_canonical_matches,listing_state'];
for (const [u, o] of Object.entries(pages).sort((a, b) => b[1].preI - a[1].preI)) {
  const i = ins.find((x) => x.url === u) ?? {};
  L.push([q(u), o.preI, o.preC, o.preI ? (o.preP / o.preI).toFixed(1) : '', o.postI, o.postC, o.postI ? (o.postP / o.postI).toFixed(1) : 'no data', q(i.coverageState ?? 'not inspected'), i.lastCrawlTime ?? '', i.googleCanonical ? i.googleCanonical === u : '', deleted.test(u) ? 'deleted 2026-11-19 (meta-refresh to /)' : 'live'].join(','));
}
writeFileSync('seo-recovery/affected-pages.csv', L.join('\n') + '\n');
const qs = agg(g.dateQuery.rows ?? [], 1);
const pq = g.pageQuery.rows ?? [];
const K = ['query,pre_impr,pre_clicks,pre_avg_pos,post_impr,post_clicks,ranking_page,intent'];
for (const [k, o] of Object.entries(qs).sort((a, b) => b[1].preI - a[1].preI)) {
  const page = pq.filter((r) => r.keys[1] === k).sort((a, b) => b.impressions - a.impressions)[0]?.keys[0] ?? '';
  const intent = /rules|how/.test(k) ? 'informational (rules/how-to)' : /apk|download/.test(k) ? 'download' : 'navigational (app name)';
  K.push([q(k), o.preI, o.preC, o.preI ? (o.preP / o.preI).toFixed(1) : '', o.postI, o.postC, q(page), intent].join(','));
}
writeFileSync('seo-recovery/affected-keywords.csv', K.join('\n') + '\n');
const tot = (f) => (g.daily.rows ?? []).filter(f).reduce((a, r) => [a[0] + r.clicks, a[1] + r.impressions, a[2] + 1], [0, 0, 0]);
console.log('pre 13-20', tot((r) => r.keys[0] >= '2026-11-13' && r.keys[0] < CUT), 'post 21-30', tot((r) => r.keys[0] >= CUT));
console.log('pages', Object.keys(pages).length, 'queries', Object.keys(qs).length);
const dev = {}; for (const r of g.dateDevice.rows ?? []) { const k = r.keys[1] + (r.keys[0] < CUT ? '_pre' : '_post'); dev[k] = (dev[k] ?? 0) + r.clicks + '/' ; }
const d2 = {}; for (const r of g.dateDevice.rows ?? []) { const k = r.keys[1] + (r.keys[0] < CUT ? ' pre' : ' post'); d2[k] = [(d2[k]?.[0] ?? 0) + r.clicks, (d2[k]?.[1] ?? 0) + r.impressions]; } console.log('device [clicks,impr]', JSON.stringify(d2));
console.log('appearance', JSON.stringify(g.appearance.rows ?? []));
console.log('total row', JSON.stringify(g.total.rows));
