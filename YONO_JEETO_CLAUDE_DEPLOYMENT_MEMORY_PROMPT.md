# Claude Code Prompt — Persist YONO JEETO GitHub-to-aaPanel Deployment Workflow

You are working in my existing YONO JEETO Astro website repository. **Do not rebuild the project or change its architecture.** I want you to permanently remember the verified deployment workflow for every future website update.

## 1. Persist these project facts

- GitHub repository: `https://github.com/DarkMagician79/SEO-Yono-Jeeto.git`
- Production branch: `main`
- Local development: my VS Code Yono-Jetto project, on Windows.
- Server: aaPanel with Nginx, Linux, Node.js and Git already installed.
- Server-side Git checkout: `/www/yonojeeto-source`
- Existing aaPanel document root: `/www/wwwroot/yonojeetogame.com`
- Public domain: `https://yonojeetogame.com`
- Framework: Astro in static-output mode; production files are generated in `dist/`.
- There is **no need for WordPress, a Node.js runtime service, PM2, or Cloudflare Pages**.
- Keep all current app routes, approved logos, unique app content, blog, search/filter interactions, grid/list mobile layouts, SEO metadata, JSON-LD, robots.txt, sitemap and llms.txt.
- Keep unverified application pages `noindex`, out of the sitemap, and download buttons in their proper verified/pending state. Never invent download links.

## 2. Make the workflow persistent

Read the existing repository-root `CLAUDE.md` and **merge** a concise section named `GitHub + aaPanel Deployment Workflow` into it. Preserve all other project instructions; never replace the whole file. Create or update `docs/DEPLOYMENT_WORKFLOW.md` with complete commands, troubleshooting, and rollback steps, and link to that document from `CLAUDE.md`.

Commit both files to GitHub **only after I approve the changes**. Treat this workflow as the default for all future site updates, including content, design, assets, app pages, and blog changes.

## 3. Local change-and-push workflow (VS Code)

Whenever I request a website change:

1. Inspect the relevant code and update only the necessary files.
2. Run the checks and production build:

```bash
npm ci
npm run check
npm run validate:content
npm run build
node scripts/audit-routes.mjs --report
```

3. Fix failures before recommending deployment. Test search, filters, both mobile views, navigation, and changed routes in a real browser when available.
4. Check `git status` and review the actual changed files. Keep secrets, `.env`, `node_modules`, and generated temporary artifacts out of Git.
5. Provide these commands for my manual GitHub push, or run them only when I explicitly authorize the push:

```bash
git status
git add -A
git commit -m "Describe the verified website update"
git push origin main
```

Never auto-push or auto-deploy merely because a file has changed.

## 4. Server-side pull, rebuild, and deployment (aaPanel Terminal)

After the new commit has reached GitHub `main`, use the EXISTING clone; do not reclone and do not replace the domain directory with a symlink.

```bash
set -euo pipefail
cd /www/yonojeeto-source

git status --short
git pull --ff-only origin main

npm ci
npm run check
npm run validate:content
npm run build
node scripts/audit-routes.mjs --report

# Back up the live document root BEFORE changing it.
umask 077
mkdir -p /www/backups
tar -czf "/www/backups/yonojeeto-before-deploy-$(date +%Y%m%d-%H%M%S).tar.gz" \
  -C /www/wwwroot yonojeetogame.com

# Deploy only the COMPILED static files, not the Git repository.
# Never use --delete without a separate review of server-managed files.
rsync -av \
  --exclude='.well-known/' \
  --exclude='.user.ini' \
  --exclude='.htaccess' \
  --exclude='502.html' \
  dist/ /www/wwwroot/yonojeetogame.com/

# Confirm key routes return valid HTTP responses.
curl -fsSIL https://yonojeetogame.com/
curl -fsSIL https://yonojeetogame.com/101z/
curl -fsSIL https://yonojeetogame.com/blog/
curl -fsSIL https://yonojeetogame.com/robots.txt
curl -fsSIL https://yonojeetogame.com/sitemap-index.xml
```

**Safety rules:** Before pulling, ensure the checkout has no unexpected local modifications. If it does, stop and ask rather than resetting. Confirm the destination path is the intended existing aaPanel document root. Don't wipe `/www/wwwroot/yonojeetogame.com`, don't use `rsync --delete` by default, and preserve `.well-known`, `.user.ini`, `.htaccess`, `502.html`, SSL files and other panel-managed files. Do not use an existing deployment script until you inspect it; a script that moves the document root or substitutes a symlink is not approved. No `systemctl restart nginx` is needed for ordinary static content updates.

## 5. Verify and roll back safely

- Confirm HTTPS, homepage, a sample app page, blog, fonts/assets, grid/list toggle, search and filtering.
- Check that review-only application pages remain `noindex` and excluded from the sitemap.
- If a check fails after deployment, report exactly what failed. Use the most recent verified backup to plan a rollback; do not automatically restore or delete files without my approval.
- Preserve a deployment report listing commit SHA, build status, backup path, changed files, tested URLs, and remaining issues.
- Warn that a no-delete `rsync` can leave stale removed pages on the server; identify such files for controlled cleanup after approval.

## 6. Add a short command reference

In `CLAUDE.md`, summarize the daily workflow as:

**Local:** Edit → test → build → commit → push to GitHub.

**aaPanel:** `cd /www/yonojeeto-source && git pull --ff-only origin main && npm ci && npm run check && npm run validate:content && npm run build && node scripts/audit-routes.mjs --report` → backup → safe `rsync` to existing document root → live checks.

**IMPORTANT:** Do not claim any action was completed unless you actually ran it and inspected its result. Do not ask to recreate the GitHub repository or reconfigure aaPanel, as both already exist.

Implement these persistent documentation updates now. Before writing a deployment automation script, inspect any existing scripts in `deploy/` and preserve current server behavior. Report the exact files changed and the instructions I should use in the next Claude Code session.
