# Deploying YONO JEETO to the existing aaPanel site

This guide covers deploying `yonojeetogame.com` to the **existing** aaPanel + Nginx static website you already have for this domain. It does not create a new aaPanel site, does not touch any other hosted domain, and does not configure Cloudflare Pages — this is the only supported deployment target for this project going forward.

**Scope of what this document does for you:** configuration, Nginx rules, and template scripts, ready for you to review and run yourself. **Nothing in this repository pushes to GitHub, connects to your server, or modifies anything on the live host automatically.** You stay in control of every step that touches the server or GitHub.

---

## 0. Before you start

- Confirm you know the aaPanel login for the server hosting `yonojeetogame.com`, and SSH access (host, port, user, key) if you plan to use the deploy script in section 5.
- This is a **fully static site** — `output: 'static'` in `astro.config.mjs`, no SSR adapter, no Node process needs to run on the server. aaPanel just needs to serve files from a directory via Nginx.
- Production domain is already correctly set in the codebase: `astro.config.mjs` has `site: 'https://yonojeetogame.com/'`, and every canonical URL, Open Graph URL, JSON-LD `url` field, sitemap entry, `robots.txt`, and `llms.txt` is generated from that one value (`src/utils/seo.ts`'s `SITE_URL`). There is nothing else to change for the domain — this was verified by grepping a full production build for any stray `localhost`/placeholder domain and finding none.

---

## 1. Identify the existing site's real document root

Do **not** assume the path. In aaPanel:

1. Log in to aaPanel → **Website** (网站) in the left sidebar.
2. Find the row for `yonojeetogame.com` and click it (or click "Settings").
3. The site's **document root** ("运行目录" / "Site Directory" / "Run directory") is shown near the top of the settings page — commonly something like `/www/wwwroot/yonojeetogame.com`, but confirm the exact path shown for *this* site rather than assuming.
4. Note that path — you'll use it as `REMOTE_SITE_ROOT` everywhere below.

While you're there, also check:
- **SSL tab**: confirm a certificate is already issued and auto-renewal is on (Let's Encrypt via aaPanel normally handles this). Section 7 asks you to re-verify HTTPS after deploy, not to set it up from scratch.
- **Config File tab**: this is where you'll paste the Nginx snippet in section 4 — it gives you the full `server { ... }` block aaPanel manages for this site.

---

## 2. Back up what's currently there

**Never skip this**, even if you believe the directory is empty or just a placeholder page.

Via SSH (replace the path with the one from step 1):

```bash
ssh your-user@your-server
ls -la /www/wwwroot/yonojeetogame.com          # see what's actually there first
tar -czf /www/wwwroot/yonojeetogame.com-backup-$(date +%Y%m%d-%H%M%S).tar.gz \
  -C /www/wwwroot yonojeetogame.com
```

Or via aaPanel's UI: **Website → yonojeetogame.com → Backup** has a one-click site backup; use that as a second, redundant copy if you prefer. Keep the backup outside the document root itself.

The deploy script in section 5 also does this automatically before it touches anything, writing to a dedicated backups directory — but do a manual check yourself first regardless, especially for the very first deploy.

---

## 3. Build the site

From the project root, on your own machine (or any machine with Node.js ≥ 22.22.0 and this repo checked out):

```bash
npm ci
npm run check            # TypeScript + Astro check — must show 0 errors
npm run validate:content # content QA gate — must show 0 errors
npm run build             # -> dist/
node scripts/audit-routes.mjs --report   # post-build route/indexability audit
```

`npm run build` produces a complete, self-contained static site in `dist/` — every one of the 60 app routes, every blog route, the homepage, policy pages, `robots.txt`, `sitemap-index.xml` + `sitemap-0.xml`, `llms.txt`, and `404.html`, all as real files/directories ready to be served as-is by Nginx. Nothing in `dist/` needs a build step, template engine, or Node process on the server.

Confirm the build is healthy before going further:

```bash
ls dist/index.html dist/404.html dist/robots.txt dist/sitemap-index.xml
grep -c "yonojeetogame.com" dist/sitemap-0.xml   # should be > 0
```

If any `npm run check` / `validate:content` / `audit-routes` step reports errors, fix them before deploying — don't deploy a build with known issues.

---

## 4. Nginx configuration for this site

The routing requirement is simple because of how this build is structured: every route is a real directory containing its own `index.html` (Astro's `trailingSlash: "always"` static output), e.g. `dist/101z/index.html` → `https://yonojeetogame.com/101z/`. Standard Nginx static-file serving handles this with no per-route rules — one `try_files` directive covers all 60 app routes and every blog route automatically.

The ready-to-use config is in **[`deploy/nginx-yonojeetogame.conf`](../deploy/nginx-yonojeetogame.conf)**. To apply it:

1. aaPanel → **Website → yonojeetogame.com → Config File**.
2. Inside the existing `server { ... }` block (do not replace the whole file — aaPanel manages your `listen`/`ssl_certificate`/etc. directives there already), add the `location` blocks and `add_header` lines from `deploy/nginx-yonojeetogame.conf`.
3. Save, then use aaPanel's "Test configuration" / reload action (or `nginx -t && nginx -s reload` over SSH) rather than a hard restart.

What that snippet gives you:
- Core routing (`try_files $uri $uri/ =404;`) for the homepage, all 60 app routes, and all blog routes.
- A proper custom 404 page (`error_page 404 /404.html;`, matching the `src/pages/404.astro` → `dist/404.html` this project now ships).
- Long-lived caching for the content-hashed `/_astro/` build assets (safe to cache forever — a new deploy never reuses old filenames), shorter caching for logo images, and short caching for `robots.txt`/`sitemap*.xml`/`llms.txt` (which change on every content update).
- Baseline security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`). HSTS is included but **commented out** — only enable it after you've confirmed HTTPS works end-to-end, since it's hard to quickly undo.

This only needs to be done **once** (or whenever you intentionally change caching/header policy) — it's not part of the repeatable per-deploy process in section 5.

---

## 5. Deploying the build (repeatable process)

You have two ways to get `dist/` onto the server. Pick one.

### Option A — scripted deploy (recommended for repeat deploys)

Two template scripts are provided:

- **[`deploy/deploy-aapanel.sh`](../deploy/deploy-aapanel.sh)** — builds, verifies, backs up the current live content, uploads the new build to a timestamped release directory, then atomically repoints the live document root (a symlink) to it. The old release stays on disk untouched.
- **[`deploy/rollback-aapanel.sh`](../deploy/rollback-aapanel.sh)** — repoints the live site back to any previous release (`--list` shows what's available).

**Before first use**, open both scripts and fill in the `CONFIGURATION` block at the top (`SSH_HOST`, `REMOTE_SITE_ROOT` from section 1, etc.) — they do nothing until you do this, and are never run automatically by anyone else.

```bash
chmod +x deploy/deploy-aapanel.sh deploy/rollback-aapanel.sh
./deploy/deploy-aapanel.sh
```

This gives you zero-downtime deploys and instant, reliable rollback (just a symlink swap — see section 6), which is why it's the recommended path. It does require that aaPanel's document-root setting for the site can point at a symlink; this is standard Nginx behavior and works out of the box, but confirm the live site serves correctly after your first run (section 7).

### Option B — manual upload (simpler, no symlink, more manual steps)

If you'd rather not use the scripted release/symlink flow:

1. Back up as in section 2.
2. Upload the **contents** of `dist/` (not the `dist` folder itself) directly into the document root from section 1, replacing what's there. Use aaPanel's File Manager (zip `dist/` locally, upload the zip via **Website → yonojeetogame.com → File Manager → Upload**, then extract in place and delete the old files first) or `rsync`/`scp` over SSH:

   ```bash
   rsync -az --delete dist/ your-user@your-server:/www/wwwroot/yonojeetogame.com/
   ```

   `--delete` removes files on the server that no longer exist in your new `dist/` (e.g. a removed blog draft) — make sure your backup from section 2 is in place first, since this is not atomic and the site is briefly in a partially-updated state during upload.
3. Rollback for this option means restoring your section 2 backup over the document root.

---

## 6. Repeatable GitHub → aaPanel workflow

You've said you'll push to GitHub yourself, so this repo is prepared but **not pushed** (no remote configured, nothing sent anywhere by this session — see section 9). Once you've pushed it to your own GitHub repository, a repeatable update cycle looks like:

1. Pull your latest changes locally (or make them directly, same as this session did).
2. `git add -A && git commit -m "..."` and `git push` to GitHub yourself, whenever you choose.
3. Run the build-verification + deploy steps from sections 3 and 5 (`./deploy/deploy-aapanel.sh` does both in one command, including the verification gate — it refuses to deploy if `check`/`validate:content`/`build` don't all pass clean).
4. Run the section 7 validation checklist.
5. If anything looks wrong, roll back immediately with `./deploy/rollback-aapanel.sh <previous-release-id>` (Option A) or restore your backup (Option B), then investigate before retrying.

This repo intentionally does **not** include a CI/CD pipeline (e.g. a GitHub Action that auto-deploys on push) — you asked for a process you run yourself, not automatic deployment. If you want that added later as a deliberate next step, it's a separate, explicit decision — say so and it can be built as its own piece of work.

---

## 7. Post-deploy validation checklist

Run through this after every deploy, not just the first one.

**HTTPS**
- [ ] `https://yonojeetogame.com/` loads with a valid certificate (no browser warning).
- [ ] `http://yonojeetogame.com/` redirects to `https://` (check aaPanel's SSL tab has "Force HTTPS" / HTTP-to-HTTPS redirect enabled if you want this — it's a separate aaPanel setting from the Nginx snippet in section 4).
- [ ] If you host both `www.yonojeetogame.com` and the bare domain, confirm aaPanel's existing redirect between them still works (this project assumes `yonojeetogame.com` as canonical, per `astro.config.mjs`).

**Routes** (spot-check, not exhaustive — all 60 app routes + blog routes build from the same templates, so a working sample is a strong signal)
- [ ] Homepage (`/`) loads, directory grid renders with real logos, search/filter/sort/view-toggle all work.
- [ ] A few app routes load, e.g. `/101z/`, `/yono-777/`, `/rummy-91/` — each shows its content, the "preview" banner (since every app is currently `status: review`, none are indexed/published yet), and a disabled "Download Link Pending" button.
- [ ] `/blog/` and a couple of article routes load, e.g. `/blog/what-are-yono-games/`.
- [ ] A URL that doesn't exist (e.g. `/this-does-not-exist/`) returns your custom 404 page, not a generic Nginx error or a blank page.
- [ ] `curl -I https://yonojeetogame.com/101z` (no trailing slash) returns a `301` to `/101z/`.

**Images**
- [ ] Logo thumbnails load on the homepage grid and on an app detail page (check Network tab — no 404s under `/images/`).
- [ ] No obvious layout shift while images load (every `<img>` ships explicit `width`/`height`, per Phase 2/3's mobile QA audit — this should already hold, just confirm it still does on the live host).

**Download button behavior**
- [ ] Every app card and detail page shows a download control — currently always the disabled **"Download Link Pending"** state (grey, non-clickable, `aria-label` describes it), since no verified download URLs have been imported yet (see `reports/verification-report.md`).
- [ ] Once you do run `npm run downloads:import` with a filled-in `Yono_Jeeto_Download_Links.xlsx` and rebuild/redeploy, confirm a newly-verified app's button becomes a real clickable link to the correct external URL, opening in a new tab (`target="_blank" rel="noopener noreferrer"`).

**Security headers**

```bash
curl -I https://yonojeetogame.com/
```

- [ ] `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` are all present (from section 4's Nginx snippet).
- [ ] `Content-Type: text/html; charset=utf-8` (or similar) on HTML pages, and correct content types for `_astro/*.css` and image files (Nginx's default MIME handling covers this; only worth checking if something looks wrong).

**Mobile**
- [ ] Load the homepage on an actual phone (or your browser's device emulation) at a narrow width — the directory grid should show exactly 2 columns, matching the Phase 2/3 mobile QA audit already performed against this build (`reports/mobile-qa-audit.md`). Nothing about deployment changes the HTML/CSS, so this should match that audit's findings; the check here is about confirming the *live* host serves the same build, not re-auditing responsiveness from scratch.

**SEO plumbing**
- [ ] `https://yonojeetogame.com/robots.txt` is reachable and references the live sitemap URL.
- [ ] `https://yonojeetogame.com/sitemap-index.xml` is reachable and lists only published pages (currently: the homepage and policy pages, plus 4 published blog posts — zero app pages, since all 60 remain `status: review`; see `reports/verification-report.md` for the current count).
- [ ] View source on an app page and confirm `<meta name="robots" content="noindex, nofollow">` is present (every unpublished page must have this — `scripts/audit-routes.mjs` already verifies this at build time, but it's worth a live spot-check after the first real deploy).

---

## 8. Rollback

- **Option A (scripted/symlink) deploys:** `./deploy/rollback-aapanel.sh --list` to see available releases and backups, then `./deploy/rollback-aapanel.sh <release-id>` to repoint the live symlink. This is instant and doesn't re-upload anything.
- **Option B (manual) deploys:** restore the tar backup made in section 2:
  ```bash
  ssh your-user@your-server
  rm -rf /www/wwwroot/yonojeetogame.com/*
  tar -xzf /www/wwwroot/yonojeetogame.com-backup-<timestamp>.tar.gz -C /www/wwwroot/
  ```
- Either way, re-run the section 7 checklist after rolling back.

---

## 9. What this session did and did not do

**Done, local to the repository:**
- Confirmed the production domain (`https://yonojeetogame.com/`) is already correctly set as the single source of truth for every canonical URL, Open Graph tag, JSON-LD `url` field, sitemap entry, `robots.txt`, and `llms.txt` — verified by grepping a full production build for stray domains (none found).
- Added a proper `404.astro` page (previously missing), confirmed it builds to `dist/404.html` as Nginx/static hosts expect.
- Added `deploy/nginx-yonojeetogame.conf`, `deploy/deploy-aapanel.sh`, `deploy/rollback-aapanel.sh`, and this guide.
- Re-ran the full verification suite (`astro check`, `validate:content`, `build`, `audit-routes --report`) — all clean; publication status (60 apps `review`/noindex, 4 blog posts `published`) and the "Download Link Pending" state are unchanged.
- Initialized a local git repository and made an initial commit of the project as it stands (see your terminal output / `git log` — no remote was added, nothing was pushed).

**Explicitly not done, by design:**
- No new aaPanel site was created; no existing aaPanel site (for this domain or any other) was modified.
- No Cloudflare Pages configuration of any kind.
- No SSH connection to any server was made, no files were uploaded anywhere, no Nginx config was edited on a live host.
- No `git push`, no GitHub remote configured, no GitHub Action/CI added.
- No download URLs were invented, imported, or marked verified — that still requires your `Yono_Jeeto_Download_Links.xlsx` (see the main `README.md`'s "Adding verified download URLs" section).
