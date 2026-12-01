#!/usr/bin/env python3
"""
Builds seo-recovery/content-audit.csv from seo-recovery/data/page-metrics.csv
(produced by content-similarity.py) plus src/data/app-registry.json.

Classification rules are explicit below; per-page overrides document manual
review findings (download domain mismatches, page-specific evidence).
Usage: python seo-recovery/scripts/build-content-audit.py [repo_root]
"""
import csv
import json
import os
import re
import sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..'))
metrics = list(csv.DictReader(open(os.path.join(ROOT, 'seo-recovery', 'data', 'page-metrics.csv'), encoding='utf-8')))
registry = {r['slug']: r for r in json.load(open(os.path.join(ROOT, 'src', 'data', 'app-registry.json'), encoding='utf-8'))}

LEGAL_MENTION = set()
for f in os.listdir(os.path.join(ROOT, 'src', 'content', 'apps')):
    s = open(os.path.join(ROOT, 'src', 'content', 'apps', f), encoding='utf-8').read()
    if re.search(r'Online Gaming Act|online money game', s, re.I):
        LEGAL_MENTION.add(f[:-3])


def host(u):
    return re.sub(r'^https?://(www\.)?([^/]+).*', r'\2', u or '')


def norm(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


# Download host does not contain the app's brand token (manual review confirmed).
DOMAIN_MISMATCH = {
    'jaiho-spin': 'download goes to rummyzip9.com (Rummy Zip brand), not a Jaiho Spin domain',
    'spin-lucky': 'download goes to mahagames-a.com (Maha Games brand), not a Spin Lucky domain',
    'top-rummy': 'download goes to spinrummy.now (Spin Rummy brand), same link as /spin-rummy/',
    'ind-rummy': 'download goes to slots-win.com, unrelated to IND Rummy name',
    'jaiho-rummy': 'download goes to jaihoclud.com (misspelt "clud" domain)',
    'yono-games': 'download goes to youonogamelotto.com (lookalike "youono" + "lotto")',
    'yono-vip': 'download goes to uonovipfast.com (lookalike "uono")',
    'spin-crush': 'download goes to a random-string domain (bsiusagakaao.2sosbfgsnaosle02.com)',
    'share-slots': 'download goes to share377.com (brand differs)',
}
REFERRAL_IN_DOMAIN = {'jaiho-arcade', 'yono-arcade'}  # jaihoreferral8.com / yonoreferral1.com

SPIN_CLUSTER = {'spin-lucky', 'spin-winner', 'spin-101', 'jaiho-spin', 'spin-crush', 'spin-gold'}
STRONG = {'jeet-spin', 'win-rummy'}

OVERRIDE = {
    'spin-lucky': ('Noindex-candidate',
                   "Page's own research says the only listing found states no version exists; no developer, no verifiable facts; "
                   "41% unique text; highest similarity in the set (0.43 with /spin-winner/); download points to a different brand's domain. "
                   "Nothing here a searcher can use except an undisclosed referral link."),
    'rush-gala': ('Improve', 'Newest page (2026-11-23) with zero research references and the lowest word count of any app page (533). '
                  'Needs the same evidence pass as /jeet-spin/ before it can justify indexing.'),
    '123-rummy': ('Retain', 'High uniqueness (87% of text unique, max similarity 0.07); honest identity-unverified framing. Apply site-wide referral disclosure/rel fixes.'),
    'jeet-spin': ('Retain', 'Best-researched page: 1,054 unique words, 3 dated research refs incl. the Act text, specific conflicting-claims evidence, legality section. Apply site-wide referral fixes.'),
    'win-rummy': ('Retain', 'Best-researched page: 1,197 unique words, 5 research refs (3 with URLs), rules + safety + legality. Apply site-wide referral fixes.'),
}

SITE = {
    '/': ('Correct', 'Directory grid renders 57 "Download" buttons that are all ?code= referral links with no disclosure or rel="sponsored"; acts as a link hub to unverified real-money operators. Add disclosure above grid, rel="sponsored nofollow", and legality notice.'),
    '/about/': ('Correct', 'Good independence + editorial-process statement, but says pages are published only when "evidence-based" while all 58 app pages are identity-unverified and the registry still marks 54 as draft; no named people/editor; no mention that download links carry referral codes.'),
    '/disclaimer/': ('Correct', 'States verified downloads link "to an external source we checked" and that the site is not affiliated with any developer, while every app page says the link operator is unverified and every link carries a referral code. Legality text (varies by state / skill vs chance) predates the 2025 Act. Add referral/affiliate disclosure and update legality.'),
    '/terms/': ('Correct', '"Listing does not imply partnership or affiliation" conflicts with referral-coded links; real-money section predates the 2025 Act.'),
    '/faq/': ('Correct', 'FAQ answer (and FAQPage schema) says a download is marked "verified" only after checking it leads to the developer\'s own site or an official store, and "we never link to generic APK mirror sites"; app pages state the opposite (link supplied, operator unverified). Materially misleading; fix text.'),
    '/privacy-policy/': ('Retain', 'Accurate and candid (discloses GTM). Minor: name hosting provider now that deployment is final.'),
    '/support/': ('Improve', 'Only contact channel is a Gmail address; no named operator, postal address or response commitment. Acceptable but weak trust signal for a YMYL-adjacent site.'),
    '/blog/': ('Retain', 'Lists only the 5 published posts; drafts are not linked.'),
}

BLOG = {
    '/blog/android-installation-blocked/': ('Retain', 'Genuinely helpful, non-commercial safety explainer (592 words); earns GSC impressions. Add a named author/reviewer.'),
    '/blog/spot-a-fake-game-app-website/': ('Retain', 'Strong, specific (969 words). Note: warning sign #1 ("the same page template reused for dozens of unrelated apps") describes this site\'s own app pages, and its advice conflicts with the site linking to unverified referral domains; fix the app pages, keep the post.'),
    '/blog/verify-apk-download-source/': ('Retain', 'Helpful how-to (540 words), top GSC impressions among posts. Same tension: site links to sources that fail its own checklist.'),
    '/blog/what-are-yono-games/': ('Correct', 'Useful category explainer, but legality bullet says real-money legality "varies by state and by game (skill vs chance)" which predates the 2025 Act; update.'),
    '/blog/teen-patti-rules/': ('Improve', 'General rules explainer (475 words) with real-money/betting terms; fine intent but thin vs competing rules pages and has no legality/responsible-play note.'),
}
DRAFT_BLOG_REASON = ('Draft stub (~110-130 words, description reads "Draft editorial assignment"); already noindex,nofollow and absent from sitemap and /blog/. '
                     'Either write it or stop building it; also stop linking any draft from app pages.')

rows = []
for m in metrics:
    url, typ = m['url'], m['type']
    slug = url.strip('/').split('/')[-1] if url != '/' else ''
    issues = []
    ref = int(m['referral_links'] or 0) > 0
    if m['redirect'] == 'True':
        rows.append(dict(url=url, type='redirect-stub', unique_words='', max_similarity='', most_similar_to='', referral_link='no',
                         issues='meta-refresh redirect to / with noindex (deleted listing)',
                         classification='Retain',
                         reason='Deleted listing; served as noindex meta-refresh to home. Prefer a server-side 301 (or 410 if no equivalent) in Nginx; a meta refresh to the home page is treated as a soft 404.'))
        continue
    if typ == 'app':
        reg = registry.get(slug, {})
        h = host(reg.get('download', {}).get('url'))
        issues.append(f'referral link ?code= to {h} without disclosure; rel="noopener noreferrer" only (no sponsored/nofollow)')
        issues.append('CTA labelled "authorized source" and facts table says "Download status: verified" while body says operator not independently verified')
        if reg.get('content', {}).get('status') == 'draft':
            issues.append('registry content.status=draft but page is published+indexed')
        issues.append('identity unverified; features list empty')
        if slug not in LEGAL_MENTION:
            issues.append('no Online Gaming Act 2025 / legality notice on page')
        issues.append('FAQPage schema (no rich-result eligibility for this site type)')
        if slug in DOMAIN_MISMATCH:
            issues.append('DOWNLOAD DOMAIN MISMATCH: ' + DOMAIN_MISMATCH[slug])
        if slug in REFERRAL_IN_DOMAIN:
            issues.append(f'download domain literally contains "referral" ({h})')
        us = float(m['unique_share'] or 0)
        ms = float(m['max_similarity'] or 0)
        if us < 0.45:
            issues.append(f'only {round(us*100)}% of text unique; {round(float(m["boilerplate_share"])*100)}% boilerplate')
        if slug in OVERRIDE:
            cls, reason = OVERRIDE[slug]
        elif slug in DOMAIN_MISMATCH:
            cls = 'Correct'
            reason = ('Download button sends users to a domain that does not match the listed app (' + DOMAIN_MISMATCH[slug] +
                      '). Confirm the correct link or remove the CTA; page otherwise carries '
                      f'{m["unique_words"]} unique words of mostly "could not verify" findings.')
            if slug in SPIN_CLUSTER:
                reason += ' Also part of the near-duplicate Spin cluster (consolidate generic "how spin apps work" text).'
        elif slug in SPIN_CLUSTER:
            cls = 'Consolidate'
            reason = (f'Near-duplicate Spin-cluster page (max Jaccard {ms:.2f} with {m["most_similar_to"]}; {round(us*100)}% unique). '
                      'Shared "how spin-style apps work", system-requirements and FAQ text should move to one hub/guide; keep only app-specific findings here or fold into the hub.')
        elif us < 0.45:
            cls = 'Consolidate'
            reason = (f'Low uniqueness ({round(us*100)}% unique, max Jaccard {ms:.2f} with {m["most_similar_to"]}). '
                      'Strip templated category explainer/FAQ into a shared guide; keep page only if app-specific evidence can be added.')
        else:
            cls = 'Improve'
            reason = (f'{m["unique_words"]} unique words, but the unique part is mostly "we could not verify X" findings from one dated search (1 research ref, no source URLs) '
                      'next to an undisclosed referral Download CTA. Add disclosure + rel, fix verified/authorized labels, add legality notice, and add verifiable, sourced facts (developer, store listing, version, permissions) or reduce to noindex.')
        rows.append(dict(url=url, type='app', unique_words=m['unique_words'], max_similarity=m['max_similarity'],
                         most_similar_to=m['most_similar_to'], referral_link='yes' if ref else 'no',
                         issues='; '.join(issues), classification=cls, reason=reason))
        continue
    # non-app pages
    if url in SITE:
        cls, reason = SITE[url]
    elif url in BLOG:
        cls, reason = BLOG[url]
    elif typ == 'blog-post' and m['indexable'] == 'False':
        cls, reason = 'Noindex-candidate', DRAFT_BLOG_REASON
    else:
        cls, reason = 'Retain', ''
    if typ == 'blog-post' and m['indexable'] == 'False':
        issues.append('draft stub, already noindex,nofollow')
    if url == '/' and ref:
        issues.append(f'{m["referral_links"]} undisclosed referral download links')
    if url in ('/faq/', '/disclaimer/'):
        issues.append('claims about "verified" downloads contradict app pages')
    rows.append(dict(url=url, type=typ, unique_words=m['words'], max_similarity='', most_similar_to='',
                     referral_link='yes' if ref else 'no', issues='; '.join(issues), classification=cls, reason=reason))

with open(os.path.join(ROOT, 'seo-recovery', 'content-audit.csv'), 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=['url', 'type', 'unique_words', 'max_similarity', 'most_similar_to', 'referral_link', 'issues', 'classification', 'reason'])
    w.writeheader()
    w.writerows(rows)

from collections import Counter
print(Counter((r['type'], r['classification']) for r in rows))
print('legal mention pages:', sorted(LEGAL_MENTION))
