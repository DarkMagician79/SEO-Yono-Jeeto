# Rollback instructions

The rollback point is git tag `pre-seo-recovery-2026-12-01`, which is commit `06752e9`, the version live from 2026-11-23 to the recovery deploy.

## Roll back the whole recovery change set (after it has been committed and deployed)
On your PC:
```
git revert <recovery-commit-sha>
git push
```
Then in the aaPanel terminal:
```
cd /www/yj-source && git pull && npm run build && rsync -a --delete --exclude=.user.ini dist/ /www/wwwroot/yonojeetogame.com/
```

## Roll back a single file (e.g. only the disclosure wording)
```
git checkout pre-seo-recovery-2026-12-01 -- src/components/DownloadCTA.astro
```
Note: the build guard (`scripts/check-referral-links.mjs`) will then fail the build if `sponsored` is removed. To intentionally drop it, also remove `&& node scripts/check-referral-links.mjs` from the `build` script in `package.json`.

## Nginx
Before editing the site config in aaPanel, copy the current config text to a file. To undo, paste the saved copy back and reload Nginx (aaPanel does this on save).
