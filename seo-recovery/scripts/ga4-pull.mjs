// Read-only GA4 pull. Usage: node seo-recovery/scripts/ga4-pull.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const secret = readdirSync('.').find((f) => /^client_secret_.*\.json$/.test(f));
const c = JSON.parse(readFileSync(secret)); const cl = c.installed ?? c.web;
const { refresh_token } = JSON.parse(readFileSync('google-token.json'));
const tok = await (await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ refresh_token, client_id: cl.client_id, client_secret: cl.client_secret, grant_type: 'refresh_token' }) })).json();
const H = { authorization: `Bearer ${tok.access_token}`, 'content-type': 'application/json' };
const sums = await (await fetch('https://analyticsadmin.googleapis.com/v1beta/accountSummaries', { headers: H })).json();
console.log(JSON.stringify(sums).slice(0, 1500));
const out = { sums };
for (const a of sums.accountSummaries ?? []) for (const p of a.propertySummaries ?? []) {
  const run = async (body) => (await fetch(`https://analyticsdata.googleapis.com/v1beta/${p.property}:runReport`, { method: 'POST', headers: H, body: JSON.stringify({ dateRanges: [{ startDate: '2026-11-01', endDate: 'today' }], ...body }) })).json();
  out[p.property] = {
    name: p.displayName,
    dailyChannel: await run({ dimensions: [{ name: 'date' }, { name: 'sessionDefaultChannelGroup' }], metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagedSessions' }] }),
    organicLanding: await run({ dimensions: [{ name: 'date' }, { name: 'landingPage' }], metrics: [{ name: 'sessions' }], dimensionFilter: { filter: { fieldName: 'sessionDefaultChannelGroup', stringFilter: { value: 'Organic Search' } } } }),
    hostEvents: await run({ dimensions: [{ name: 'date' }, { name: 'hostName' }], metrics: [{ name: 'eventCount' }] }),
  };
}
writeFileSync('seo-recovery/data/ga4-raw.json', JSON.stringify(out, null, 2));
