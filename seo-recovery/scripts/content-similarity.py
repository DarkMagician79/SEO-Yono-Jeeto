#!/usr/bin/env python3
"""
Content-quality / near-duplicate audit for the built YONO JEETO site.

Reads ONLY the built HTML in dist/ (read-only) plus src/data/app-registry.json,
and writes results into seo-recovery/data/.

Outputs:
  seo-recovery/data/similarity.csv          pairwise 5-word-shingle Jaccard (app pages)
  seo-recovery/data/page-metrics.csv        per-page metrics (all indexable HTML pages)
  seo-recovery/data/similarity-summary.json distribution + top pairs + boilerplate shares

Two similarity modes are computed:
  raw        - visible <main> text as rendered
  normalized - the page's own app name (and slug variants) replaced by a token
               "APPNAME", so templated sentences that only differ by the app name
               are detected as duplicates (this is what a scaled-content
               classifier effectively sees).

Usage:  python seo-recovery/scripts/content-similarity.py [repo_root]
"""
import csv
import json
import os
import re
import sys
from html.parser import HTMLParser
from itertools import combinations
from collections import Counter, defaultdict

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..'))
DIST = os.path.join(ROOT, 'dist')
OUT = os.path.join(ROOT, 'seo-recovery', 'data')
K = 5  # shingle size (words)
BOILERPLATE_DF = 0.25  # shingle on >=25% of app pages = template boilerplate

os.makedirs(OUT, exist_ok=True)


class MainText(HTMLParser):
    """Collect visible text inside <main>, skipping script/style/noscript/svg."""
    SKIP = {'script', 'style', 'noscript', 'svg', 'template'}
    BLOCK = {'p', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'dt', 'dd', 'td', 'th',
             'summary', 'div', 'section', 'br', 'tr', 'blockquote', 'figcaption'}

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.in_main = 0
        self.skip = 0
        self.parts = []
        self.all_parts = []
        self.title = ''
        self._in_title = False
        self.meta = {}
        self.links = []
        self.canonical = None
        self.ldjson = []
        self._in_ld = False
        self._ld_buf = []
        self.h1 = []
        self._in_h1 = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'main':
            self.in_main += 1
        if tag in self.SKIP:
            self.skip += 1
            if tag == 'script' and a.get('type') == 'application/ld+json':
                self._in_ld = True
                self._ld_buf = []
        if tag == 'title':
            self._in_title = True
        if tag == 'h1':
            self._in_h1 = True
        if tag == 'meta' and a.get('name'):
            self.meta[a['name'].lower()] = a.get('content', '')
        if tag == 'link' and a.get('rel') == 'canonical':
            self.canonical = a.get('href')
        if tag == 'a' and a.get('href'):
            self.links.append((a.get('href'), a.get('rel') or '', self.in_main > 0))
        if tag in self.BLOCK:
            self.parts.append('\n') if self.in_main else None
            self.all_parts.append('\n')

    def handle_endtag(self, tag):
        if tag == 'main':
            self.in_main = max(0, self.in_main - 1)
        if tag in self.SKIP:
            self.skip = max(0, self.skip - 1)
            if tag == 'script' and self._in_ld:
                self._in_ld = False
                try:
                    self.ldjson.append(json.loads(''.join(self._ld_buf)))
                except Exception:
                    pass
        if tag == 'title':
            self._in_title = False
        if tag == 'h1':
            self._in_h1 = False
        if tag in self.BLOCK:
            if self.in_main:
                self.parts.append('\n')

    def handle_data(self, data):
        if self._in_ld:
            self._ld_buf.append(data)
            return
        if self._in_title:
            self.title += data
        if self._in_h1:
            self.h1.append(data.strip())
        if self.skip:
            return
        self.all_parts.append(data)
        if self.in_main:
            self.parts.append(data)


WORD = re.compile(r"[a-z0-9₹][a-z0-9₹'.,-]*", re.I)


def tokens(text):
    out = []
    for w in WORD.findall(text.lower()):
        w = w.strip(".,'-")
        if w:
            out.append(w)
    return out


def shingles(toks, k=K):
    return [' '.join(toks[i:i + k]) for i in range(max(0, len(toks) - k + 1))]


def jaccard(a, b):
    if not a or not b:
        return 0.0
    return len(a & b) / len(a | b)


def ld_types(objs):
    types = []

    def walk(o):
        if isinstance(o, dict):
            t = o.get('@type')
            if t:
                types.extend(t if isinstance(t, list) else [t])
            for v in o.values():
                walk(v)
        elif isinstance(o, list):
            for v in o:
                walk(v)
    walk(objs)
    return sorted(set(types))


def parse(path):
    with open(path, encoding='utf-8') as f:
        html = f.read()
    p = MainText()
    p.feed(html)
    text = re.sub(r'[ \t\r\f\v]+', ' ', ''.join(p.parts))
    text = re.sub(r'\n\s*\n+', '\n', text).strip()
    return p, text, html


# ---------- discover pages ----------
registry = json.load(open(os.path.join(ROOT, 'src', 'data', 'app-registry.json'), encoding='utf-8'))
reg = {r['slug']: r for r in registry}
app_md = {os.path.splitext(f)[0] for f in os.listdir(os.path.join(ROOT, 'src', 'content', 'apps')) if f.endswith('.md')}

pages = []  # (url, type, path)
for name in sorted(os.listdir(DIST)):
    full = os.path.join(DIST, name, 'index.html')
    if name == 'blog':
        pages.append(('/blog/', 'blog-index', full))
        for b in sorted(os.listdir(os.path.join(DIST, 'blog'))):
            bf = os.path.join(DIST, 'blog', b, 'index.html')
            if os.path.isfile(bf):
                pages.append((f'/blog/{b}/', 'blog-post', bf))
        continue
    if os.path.isfile(full):
        t = 'app' if (name in app_md or name in reg) else 'site'
        pages.append((f'/{name}/', t, full))
pages.insert(0, ('/', 'home', os.path.join(DIST, 'index.html')))

data = {}
for url, typ, path in pages:
    p, text, html = parse(path)
    robots = p.meta.get('robots', '')
    is_redirect = 'http-equiv="refresh"' in html[:800]
    slug = url.strip('/').split('/')[-1] if url != '/' else ''
    appname = (reg.get(slug) or {}).get('appName') or (p.h1[0] if p.h1 else slug)
    data[url] = dict(url=url, type=typ, path=path, text=text, title=p.title.strip(),
                     robots=robots, redirect=is_redirect, links=p.links,
                     ld=ld_types(p.ldjson), h1=p.h1, appname=appname, slug=slug,
                     description=p.meta.get('description', ''))

# ---------- app page similarity ----------
apps = [u for u, d in data.items() if d['type'] == 'app' and not d['redirect'] and 'noindex' not in d['robots']]
apps_all = [u for u, d in data.items() if d['type'] == 'app' and not d['redirect']]


def name_variants(d):
    n = d['appname']
    vs = {n, n.replace(' ', ''), d['slug'].replace('-', ' '), d['slug']}
    r = reg.get(d['slug']) or {}
    if r.get('rawAppName'):
        vs.add(r['rawAppName'])
    return sorted({v for v in vs if v}, key=len, reverse=True)


for u in apps_all:
    d = data[u]
    raw_t = tokens(d['text'])
    norm_text = d['text']
    for v in name_variants(d):
        norm_text = re.sub(re.escape(v), ' APPNAME ', norm_text, flags=re.I)
    norm_t = tokens(norm_text)
    d['raw_tokens'] = raw_t
    d['norm_tokens'] = norm_t
    d['raw_sh'] = shingles(raw_t)
    d['norm_sh'] = shingles(norm_t)
    d['raw_set'] = set(d['raw_sh'])
    d['norm_set'] = set(d['norm_sh'])

# document frequency of normalized shingles across indexable app pages
df = Counter()
for u in apps_all:
    df.update(data[u]['norm_set'])
N = len(apps_all)

for u in apps_all:
    d = data[u]
    sh = d['norm_sh']
    toks = d['norm_tokens']
    covered_unique = [False] * len(toks)
    covered_boiler = [False] * len(toks)
    for i, s in enumerate(sh):
        if df[s] == 1:
            for j in range(i, i + K):
                covered_unique[j] = True
        if df[s] >= max(2, BOILERPLATE_DF * N):
            for j in range(i, i + K):
                covered_boiler[j] = True
    d['words'] = len(toks)
    d['unique_words'] = sum(covered_unique)
    d['boiler_words'] = sum(covered_boiler)
    d['unique_share'] = round(d['unique_words'] / len(toks), 3) if toks else 0
    d['boiler_share'] = round(d['boiler_words'] / len(toks), 3) if toks else 0

rows = []
for a, b in combinations(apps_all, 2):
    rj = jaccard(data[a]['raw_set'], data[b]['raw_set'])
    nj = jaccard(data[a]['norm_set'], data[b]['norm_set'])
    # containment: share of A's shingles also on B
    ca = len(data[a]['norm_set'] & data[b]['norm_set']) / max(1, len(data[a]['norm_set']))
    cb = len(data[a]['norm_set'] & data[b]['norm_set']) / max(1, len(data[b]['norm_set']))
    rows.append((a, b, round(rj, 4), round(nj, 4), round(ca, 4), round(cb, 4)))

rows.sort(key=lambda r: -r[3])
with open(os.path.join(OUT, 'similarity.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.writer(f)
    w.writerow(['page_a', 'page_b', 'jaccard_raw', 'jaccard_name_normalized', 'containment_a_in_b', 'containment_b_in_a'])
    w.writerows(rows)

best = defaultdict(lambda: (0.0, ''))
for a, b, rj, nj, ca, cb in rows:
    if nj > best[a][0]:
        best[a] = (nj, b)
    if nj > best[b][0]:
        best[b] = (nj, a)


def hist(vals, edges):
    h = {}
    for lo, hi in zip(edges, edges[1:]):
        h[f'{lo:.2f}-{hi:.2f}'] = sum(1 for v in vals if lo <= v < hi)
    return h


def pct(vals, q):
    s = sorted(vals)
    if not s:
        return 0
    i = min(len(s) - 1, int(round(q * (len(s) - 1))))
    return s[i]


nj_vals = [r[3] for r in rows]
rj_vals = [r[2] for r in rows]
edges = [0, 0.05, 0.1, 0.15, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1.01]

# most common boilerplate shingles (normalized)
common = [(s, c) for s, c in df.most_common(40)]

# ---------- site-wide (all indexable pages) metrics ----------
REF_RE = re.compile(r'[?&](code|ref|aff|invite|referral|inviteCode|pid|c)=', re.I)
CLAIMS = {
    'earn_money': r'\bearn (real )?money\b|\bearn cash\b|\bmake money\b',
    'bonus': r'\bbonus(es)?\b|\bwelcome bonus\b|\bsign-?up bonus\b',
    'withdrawal': r'\bwithdraw(al|als|n)?\b',
    'real_money': r'\breal[- ]money\b',
    'safe_claim_positive': r'\b(100% safe|is safe and|completely safe|totally safe|trusted app|secure app)\b',
    'official': r'\bofficial\b',
    'latest_apk': r'\blatest (version|apk)\b|\bdownload (the )?latest\b',
    'legality_2025_act': r'Online Gaming Act|Promotion and Regulation of Online Gaming',
    'responsible_gaming': r'responsible gaming|gambling problem|helpline|addict|18\+|18 years',
    'referral_disclosure': r'referral|affiliate|commission|we (may )?earn|sponsored|paid link',
    'not_verified_hedge': r'not (been )?(independently )?verified|could not (be )?(confirm|verif)|unverified|we found no',
}

metrics_rows = []
for u, d in data.items():
    text = d['text']
    toks = tokens(text)
    ext = [(h, r) for h, r, inmain in d['links'] if h.startswith('http') and 'yonojeetogame.com' not in h]
    ref = [h for h, r in ext if REF_RE.search(h)]
    rels = sorted({r for h, r in ext if REF_RE.search(h)})
    claims = {k: len(re.findall(v, text, re.I)) for k, v in CLAIMS.items()}
    title_flags = [k for k, v in {'official': r'official', 'latest apk': r'latest', 'earn money': r'earn|money',
                                  'apk': r'\bapk\b', 'bonus': r'bonus'}.items() if re.search(v, d['title'], re.I)]
    metrics_rows.append(dict(
        url=u, type=d['type'], indexable=('noindex' not in d['robots'] and not d['redirect']),
        redirect=d['redirect'], title=d['title'], words=len(toks),
        unique_words=d.get('unique_words', ''), unique_share=d.get('unique_share', ''),
        boilerplate_share=d.get('boiler_share', ''),
        max_similarity=round(best[u][0], 4) if u in best else '',
        most_similar_to=best[u][1] if u in best else '',
        external_links=len(ext), referral_links=len(set(ref)),
        referral_host=';'.join(sorted({re.sub(r'^https?://([^/]+).*', r'\1', h) for h in ref})),
        referral_rel=';'.join(rels) or '',
        ld_types=';'.join(d['ld']), title_flags=';'.join(title_flags),
        **{f'c_{k}': v for k, v in claims.items()},
    ))

with open(os.path.join(OUT, 'page-metrics.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=list(metrics_rows[0].keys()))
    w.writeheader()
    w.writerows(metrics_rows)

summary = dict(
    app_pages_compared=N,
    app_pages_indexable=len(apps),
    pairs=len(rows),
    shingle_size=K,
    jaccard_raw=dict(mean=round(sum(rj_vals) / len(rj_vals), 4), median=pct(rj_vals, .5), p90=pct(rj_vals, .9), max=max(rj_vals), hist=hist(rj_vals, edges)),
    jaccard_normalized=dict(mean=round(sum(nj_vals) / len(nj_vals), 4), median=pct(nj_vals, .5), p90=pct(nj_vals, .9), max=max(nj_vals), hist=hist(nj_vals, edges)),
    top_pairs=[dict(a=r[0], b=r[1], jaccard_raw=r[2], jaccard_normalized=r[3]) for r in rows[:25]],
    per_page={u: dict(words=data[u]['words'], unique_words=data[u]['unique_words'], unique_share=data[u]['unique_share'],
                      boilerplate_share=data[u]['boiler_share'], max_sim=round(best[u][0], 4), most_similar_to=best[u][1])
              for u in apps_all},
    avg_unique_share=round(sum(data[u]['unique_share'] for u in apps_all) / N, 3),
    avg_boilerplate_share=round(sum(data[u]['boiler_share'] for u in apps_all) / N, 3),
    median_words=pct([data[u]['words'] for u in apps_all], .5),
    median_unique_words=pct([data[u]['unique_words'] for u in apps_all], .5),
    top_boilerplate_shingles=[dict(shingle=s, pages=c) for s, c in common],
)
with open(os.path.join(OUT, 'similarity-summary.json'), 'w', encoding='utf-8') as f:
    json.dump(summary, f, indent=1, ensure_ascii=False)

print(json.dumps({k: v for k, v in summary.items() if k not in ('per_page', 'top_boilerplate_shingles')}, indent=1))
