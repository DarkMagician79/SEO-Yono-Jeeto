#!/usr/bin/env node
/**
 * Read-only Google Search Console report (last 28 days) for the site.
 * Auth: OAuth desktop flow with the user's own Google account; the client
 * secret JSON and cached token are git-ignored. Writes reports/search-console-report.md.
 *
 *   node scripts/search-console-report.mjs            # queries, pages, sitemaps
 *   node scripts/search-console-report.mjs --inspect  # also URL Inspection per app page
 */
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createServer } from 'node:http';
import { createHash, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SITE = process.env.GSC_SITE || 'https://yonojeetogame.com/';
const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const TOKEN_PATH = path.join(ROOT, 'google-token.json');
const REPORT_PATH = path.join(ROOT, 'reports/search-console-report.md');
const INSPECT = process.argv.includes('--inspect');

function loadClient() {
  const file =
    process.env.GOOGLE_CLIENT_SECRET_FILE ||
    path.join(ROOT, readdirSync(ROOT).find((f) => /^client_secret_.*\.json$/.test(f)) ?? '');
  if (!file || !existsSync(file)) throw new Error('No client_secret_*.json found in the project root.');
  const raw = JSON.parse(readFileSync(file, 'utf-8'));
  const c = raw.installed ?? raw.web;
  return { id: c.client_id, secret: c.client_secret };
}

async function tokenRequest(params) {
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`Token request failed: ${json.error ?? res.status} ${json.error_description ?? ''}`);
  return json;
}

async function interactiveLogin(client) {
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const state = randomBytes(16).toString('hex');

  const server = createServer();
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const redirect = `http://127.0.0.1:${server.address().port}`;

  const authUrl =
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: client.id,
      redirect_uri: redirect,
      response_type: 'code',
      scope: SCOPE,
      access_type: 'offline',
      prompt: 'consent',
      state,
      code_challenge: challenge,
      code_challenge_method: 'S256',
    });

  console.log('Opening your browser to sign in. If nothing opens, visit:\n' + authUrl + '\n');
  const [cmd, args] =
    process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', authUrl]] : ['xdg-open', [authUrl]];
  spawn(cmd, args, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();

  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      server.close();
      reject(new Error('Timed out waiting for sign-in (5 min).'));
    }, 300000);
    server.on('request', (req, res) => {
      const u = new URL(req.url, redirect);
      if (u.searchParams.get('state') !== state || !u.searchParams.get('code')) {
        res.end('Waiting for sign-in...');
        return;
      }
      res.end('Signed in. You can close this tab and return to the terminal.');
      clearTimeout(timer);
      resolve(u.searchParams.get('code'));
    });
  });
  server.close();

  const tok = await tokenRequest({
    code,
    client_id: client.id,
    client_secret: client.secret,
    redirect_uri: redirect,
    grant_type: 'authorization_code',
    code_verifier: verifier,
  });
  writeFileSync(TOKEN_PATH, JSON.stringify({ refresh_token: tok.refresh_token }, null, 2), { mode: 0o600 });
  return tok.access_token;
}

async function getAccessToken() {
  const client = loadClient();
  if (existsSync(TOKEN_PATH)) {
    const { refresh_token } = JSON.parse(readFileSync(TOKEN_PATH, 'utf-8'));
    if (refresh_token) {
      const tok = await tokenRequest({
        refresh_token,
        client_id: client.id,
        client_secret: client.secret,
        grant_type: 'refresh_token',
      });
      return tok.access_token;
    }
  }
  return interactiveLogin(client);
}

async function api(token, url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${res.status} ${url}\n${JSON.stringify(json)}`);
  return json;
}

const iso = (d) => d.toISOString().slice(0, 10);
const end = new Date(Date.now() - 3 * 86400000); // Search Console data lags ~2-3 days
const start = new Date(end.getTime() - 27 * 86400000);
const siteEnc = encodeURIComponent(SITE);
const pct = (n) => `${(n * 100).toFixed(1)}%`;

async function main() {
  const token = await getAccessToken();

  const query = (dimension, rowLimit) =>
    api(token, `https://www.googleapis.com/webmasters/v3/sites/${siteEnc}/searchAnalytics/query`, {
      startDate: iso(start),
      endDate: iso(end),
      dimensions: [dimension],
      rowLimit,
    });

  const [queries, pages, totals, sitemaps] = await Promise.all([
    query('query', 50),
    query('page', 100),
    api(token, `https://www.googleapis.com/webmasters/v3/sites/${siteEnc}/searchAnalytics/query`, {
      startDate: iso(start),
      endDate: iso(end),
    }),
    api(token, `https://www.googleapis.com/webmasters/v3/sites/${siteEnc}/sitemaps`).catch((e) => ({ error: e.message })),
  ]);

  const t = totals.rows?.[0] ?? { clicks: 0, impressions: 0, ctr: 0, position: 0 };
  const L = [];
  L.push('# Search Console report', '');
  L.push(`Site: ${SITE}  `, `Period: ${iso(start)} to ${iso(end)} (28 days)  `, `Generated: ${new Date().toISOString()}`, '');
  L.push('## Totals', '', '| Clicks | Impressions | CTR | Avg position |', '|---|---|---|---|');
  L.push(`| ${t.clicks} | ${t.impressions} | ${pct(t.ctr)} | ${t.position.toFixed(1)} |`, '');

  L.push('## Top queries', '', '| Query | Clicks | Impressions | CTR | Position |', '|---|---|---|---|---|');
  for (const r of queries.rows ?? []) L.push(`| ${r.keys[0]} | ${r.clicks} | ${r.impressions} | ${pct(r.ctr)} | ${r.position.toFixed(1)} |`);
  if (!queries.rows?.length) L.push('| (no data yet) | | | | |');

  L.push('', '## Top pages', '', '| Page | Clicks | Impressions | CTR | Position |', '|---|---|---|---|---|');
  for (const r of pages.rows ?? []) L.push(`| ${r.keys[0]} | ${r.clicks} | ${r.impressions} | ${pct(r.ctr)} | ${r.position.toFixed(1)} |`);
  if (!pages.rows?.length) L.push('| (no data yet) | | | | |');

  L.push('', '## Sitemaps', '');
  if (sitemaps.error) L.push(`Could not read sitemaps: ${sitemaps.error}`);
  else if (!sitemaps.sitemap?.length) L.push('No sitemaps submitted in Search Console.');
  else {
    L.push('| Sitemap | Last downloaded | Errors | Warnings | Submitted URLs | Indexed |', '|---|---|---|---|---|---|');
    for (const s of sitemaps.sitemap) {
      const c = (s.contents ?? []).reduce((a, x) => ({ sub: a.sub + Number(x.submitted ?? 0), idx: a.idx + Number(x.indexed ?? 0) }), { sub: 0, idx: 0 });
      L.push(`| ${s.path} | ${s.lastDownloaded ?? '-'} | ${s.errors} | ${s.warnings} | ${c.sub} | ${c.idx} |`);
    }
  }

  if (INSPECT) {
    const registry = JSON.parse(readFileSync(path.join(ROOT, 'src/data/app-registry.json'), 'utf-8'));
    const urls = [SITE, ...registry.map((e) => `${SITE}${e.slug}/`)];
    L.push('', '## URL Inspection (Google index status)', '', '| URL | Verdict | Coverage | Last crawl |', '|---|---|---|---|');
    const inspectOne = async (u) => {
      try {
        const r = await api(token, 'https://searchconsole.googleapis.com/v1/urlInspection/index:inspect', {
          inspectionUrl: u,
          siteUrl: SITE,
        });
        const s = r.inspectionResult?.indexStatusResult ?? {};
        return `| ${u} | ${s.verdict ?? '-'} | ${s.coverageState ?? '-'} | ${s.lastCrawlTime ?? '-'} |`;
      } catch (e) {
        return `| ${u} | error | ${e.message.split('\n')[0]} | |`;
      }
    };
    for (let i = 0; i < urls.length; i += 5) {
      L.push(...(await Promise.all(urls.slice(i, i + 5).map(inspectOne))));
      process.stdout.write(`Inspected ${Math.min(i + 5, urls.length)}/${urls.length}\r`);
    }
    process.stdout.write('\n');
  }

  writeFileSync(REPORT_PATH, L.join('\n') + '\n');
  console.log(`Report written: ${REPORT_PATH}`);
  console.log(`Clicks ${t.clicks}, impressions ${t.impressions}, queries ${queries.rows?.length ?? 0}, pages ${pages.rows?.length ?? 0}`);
}

main().catch((e) => {
  console.error('Failed:', e.message);
  process.exit(1);
});
