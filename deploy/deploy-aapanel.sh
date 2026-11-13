#!/usr/bin/env bash
#
# YONO JEETO -> existing aaPanel site deployment TEMPLATE.
#
# This script is NOT run automatically by anyone on this project. Fill in
# the configuration block below with your actual server details, review the
# whole script, then run it yourself from a machine that has SSH access to
# the aaPanel server. It targets the EXISTING yonojeetogame.com site only —
# it never creates a new aaPanel site and never touches any other domain's
# document root.
#
# What it does, in order:
#   1. Runs the full local build/check/validate pipeline and refuses to
#      deploy if any step fails (build verification).
#   2. Makes a timestamped tar backup of whatever is currently in the
#      remote document root, kept on the server (not deleted by this
#      script) so you can roll back.
#   3. Uploads dist/ into a new timestamped release directory on the
#      server, then atomically repoints the document root via a symlink
#      swap — so the live site is never mid-upload/half-updated, and a
#      rollback is just repointing the symlink to the previous release.
#
# Requires: rsync and ssh available locally; passwordless (key-based) SSH
# access to the server already configured; the remote user able to write to
# the paths below.

set -euo pipefail

# ---------------------------------------------------------------------------
# CONFIGURATION — fill these in before running.
# ---------------------------------------------------------------------------
SSH_HOST="user@your-server-ip-or-hostname"        # e.g. root@203.0.113.10
SSH_PORT="22"
# The aaPanel site's actual document root. Find this in aaPanel ->
# Website -> yonojeetogame.com -> the path shown at the top of the site
# settings page (commonly /www/wwwroot/yonojeetogame.com, but confirm —
# do not assume).
REMOTE_SITE_ROOT="/www/wwwroot/yonojeetogame.com"
# Where this script keeps dated releases, as a sibling of the live site
# root (adjust if your aaPanel user can't write outside REMOTE_SITE_ROOT's
# parent — in that case, put REMOTE_RELEASES_DIR inside REMOTE_SITE_ROOT's
# parent directory instead, never inside the live docroot itself).
REMOTE_RELEASES_DIR="/www/wwwroot/yonojeetogame.com-releases"
REMOTE_BACKUPS_DIR="/www/wwwroot/yonojeetogame.com-backups"
# ---------------------------------------------------------------------------

RELEASE_ID="$(date +%Y%m%d-%H%M%S)"
LOCAL_DIST="dist"

echo "==> 1/5  Installing dependencies and running build verification"
npm ci
npm run check
npm run validate:content
npm run build
node scripts/audit-routes.mjs --report
echo "    Build verification passed."

if [ ! -f "${LOCAL_DIST}/index.html" ]; then
  echo "ERROR: ${LOCAL_DIST}/index.html not found after build — refusing to deploy." >&2
  exit 1
fi

echo "==> 2/5  Preparing remote directories"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "mkdir -p '${REMOTE_RELEASES_DIR}' '${REMOTE_BACKUPS_DIR}'"

echo "==> 3/5  Backing up current live content (if any) before touching anything"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "
  if [ -d '${REMOTE_SITE_ROOT}' ] && [ \"\$(ls -A '${REMOTE_SITE_ROOT}' 2>/dev/null)\" ]; then
    tar -czf '${REMOTE_BACKUPS_DIR}/backup-${RELEASE_ID}.tar.gz' -C '$(dirname "${REMOTE_SITE_ROOT}")' '$(basename "${REMOTE_SITE_ROOT}")'
    echo '    Backup written to ${REMOTE_BACKUPS_DIR}/backup-${RELEASE_ID}.tar.gz'
  else
    echo '    REMOTE_SITE_ROOT is empty or missing — nothing to back up (first deploy?). Continuing.'
  fi
"

echo "==> 4/5  Uploading new release ${RELEASE_ID}"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "mkdir -p '${REMOTE_RELEASES_DIR}/${RELEASE_ID}'"
rsync -az --delete -e "ssh -p ${SSH_PORT}" "${LOCAL_DIST}/" "${SSH_HOST}:${REMOTE_RELEASES_DIR}/${RELEASE_ID}/"

echo "==> 5/5  Atomically switching the live site to the new release"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "
  set -e
  # If REMOTE_SITE_ROOT is already a symlink (from a previous run of this
  # script), just repoint it. If it's a real directory (first-ever run),
  # move it aside instead of deleting it, then create the symlink.
  if [ -L '${REMOTE_SITE_ROOT}' ]; then
    ln -sfn '${REMOTE_RELEASES_DIR}/${RELEASE_ID}' '${REMOTE_SITE_ROOT}'
  else
    if [ -d '${REMOTE_SITE_ROOT}' ]; then
      mv '${REMOTE_SITE_ROOT}' '${REMOTE_SITE_ROOT}.pre-symlink-${RELEASE_ID}'
      echo '    Moved original non-symlink docroot to ${REMOTE_SITE_ROOT}.pre-symlink-${RELEASE_ID} (kept, not deleted).'
    fi
    ln -sfn '${REMOTE_RELEASES_DIR}/${RELEASE_ID}' '${REMOTE_SITE_ROOT}'
  fi
"

echo ""
echo "Deployed release ${RELEASE_ID}."
echo "Live docroot: ${REMOTE_SITE_ROOT} -> ${REMOTE_RELEASES_DIR}/${RELEASE_ID}"
echo "Backup (pre-deploy snapshot): ${REMOTE_BACKUPS_DIR}/backup-${RELEASE_ID}.tar.gz"
echo ""
echo "Now verify the live site (see docs/AAPANEL_DEPLOYMENT.md, 'Post-deploy validation')."
echo "To roll back this specific release, run: deploy/rollback-aapanel.sh ${RELEASE_ID}"
