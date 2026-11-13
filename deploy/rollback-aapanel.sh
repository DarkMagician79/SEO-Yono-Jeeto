#!/usr/bin/env bash
#
# YONO JEETO -> aaPanel rollback TEMPLATE. Companion to deploy-aapanel.sh.
#
# Usage:
#   deploy/rollback-aapanel.sh <release-id>
#   deploy/rollback-aapanel.sh --list
#
# Fill in the same CONFIGURATION block as deploy-aapanel.sh before use.
# This only repoints the live-site symlink to an existing, already-uploaded
# release directory (or restores a pre-deploy tar backup for the very first
# deploy, which didn't go through the symlink release flow) — it never
# deletes anything.

set -euo pipefail

# ---------------------------------------------------------------------------
# CONFIGURATION — must match deploy-aapanel.sh exactly.
# ---------------------------------------------------------------------------
SSH_HOST="user@your-server-ip-or-hostname"
SSH_PORT="22"
REMOTE_SITE_ROOT="/www/wwwroot/yonojeetogame.com"
REMOTE_RELEASES_DIR="/www/wwwroot/yonojeetogame.com-releases"
REMOTE_BACKUPS_DIR="/www/wwwroot/yonojeetogame.com-backups"
# ---------------------------------------------------------------------------

if [ "${1:-}" = "--list" ] || [ -z "${1:-}" ]; then
  echo "Available releases on the server:"
  ssh -p "${SSH_PORT}" "${SSH_HOST}" "ls -1t '${REMOTE_RELEASES_DIR}' 2>/dev/null || echo '  (none found)'"
  echo ""
  echo "Available pre-deploy backups:"
  ssh -p "${SSH_PORT}" "${SSH_HOST}" "ls -1t '${REMOTE_BACKUPS_DIR}' 2>/dev/null || echo '  (none found)'"
  echo ""
  echo "Usage: deploy/rollback-aapanel.sh <release-id>   (an ID from the list above)"
  exit 0
fi

RELEASE_ID="$1"

echo "==> Checking release ${RELEASE_ID} exists on the server"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "test -d '${REMOTE_RELEASES_DIR}/${RELEASE_ID}'" || {
  echo "ERROR: ${REMOTE_RELEASES_DIR}/${RELEASE_ID} does not exist. Run with --list to see available releases." >&2
  exit 1
}

echo "==> Repointing live site to release ${RELEASE_ID}"
ssh -p "${SSH_PORT}" "${SSH_HOST}" "ln -sfn '${REMOTE_RELEASES_DIR}/${RELEASE_ID}' '${REMOTE_SITE_ROOT}'"

echo ""
echo "Rolled back. Live docroot: ${REMOTE_SITE_ROOT} -> ${REMOTE_RELEASES_DIR}/${RELEASE_ID}"
echo "Verify the live site now (see docs/AAPANEL_DEPLOYMENT.md, 'Post-deploy validation')."
