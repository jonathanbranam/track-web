#!/usr/bin/env bash
set -euo pipefail

APP_DIR="${APP_DIR:-$(dirname "$(dirname "$(realpath "$0")")")}"
LOG_FILE="${APP_DIR}/logs/deploy.log"

cd "${APP_DIR}"
mkdir -p logs

ts() { date -u '+%Y-%m-%dT%H:%M:%SZ'; }
log()  { echo "[$(ts)] $*"; }
step() { echo "[$(ts)] RUNNING: $1"; }
done_step() { echo "[$(ts)] COMPLETED: $1"; }

trap 'log "ERROR: deploy failed (exit $?) at line $LINENO"' ERR

log "=== Build started ==="

# Caddy serves each client-*/dist while this script runs, so a build never writes
# there. Every client builds into its own staging folder, and the folders are
# swapped in by rename only after all builds (server included) have succeeded.
# A failed deploy leaves the old clients serving. The names carry this run's pid,
# so an overlapping deploy can't swap in another run's half-written build.
APPS=(time watch proto trips play games admin me home talks xmas)
NEXT="dist.next-$$"
OLD="dist.old-$$"

cleanup() {
  for app in "${APPS[@]}"; do
    rm -rf "client-${app}/${NEXT}"
  done
}
trap cleanup EXIT

# Read the commit now: it is what gets built. version.json is written at the end.
SHA=$(git rev-parse --short HEAD)
COMMIT_TIME=$(git log -1 --format=%cI)

step "npm install"
npm install --include=dev
# `npm install` may rewrite package-lock.json with non-deterministic
# `"peer": true` markers on optional platform binaries (lightningcss/esbuild).
# Restore it so the tree stays clean and the *next* deploy's `git pull --ff-only`
# isn't blocked. node_modules is already installed, so the build below is
# unaffected. Only package-lock.json is touched — other local changes are kept.
if ! git diff --quiet -- package-lock.json; then
  echo "Restoring package-lock.json after npm install"
  git checkout -- package-lock.json
fi
done_step "npm install"

for app in "${APPS[@]}"; do
  step "build:${app}"
  # Not `npm run build:<app>`: --outDir would not reach vite through two npm runs.
  npm run build -w "client-${app}" -- --outDir "${NEXT}"
  # -s: a build that exits 0 without an entry page must not replace a good one.
  if [ ! -s "client-${app}/${NEXT}/index.html" ]; then
    log "ERROR: build:${app} produced no index.html"
    exit 1
  fi
  done_step "build:${app}"
done

step "build:server"
npm run build:server
done_step "build:server"

# Two renames per client: dist is absent only for the instant between them, and
# is never empty or half-written.
step "swap client builds"
for app in "${APPS[@]}"; do
  dir="client-${app}"
  if [ -d "${dir}/dist" ]; then
    mv "${dir}/dist" "${dir}/${OLD}"
  fi
  if ! mv "${dir}/${NEXT}" "${dir}/dist"; then
    if [ -d "${dir}/${OLD}" ]; then mv "${dir}/${OLD}" "${dir}/dist"; fi
    log "ERROR: could not swap in ${dir}/dist"
    exit 1
  fi
  rm -rf "${dir}/${OLD}"
done
done_step "swap client builds"

# Caddy and pm2 save come before pm2 restart on purpose. `pm2 restart` treekills
# the app's process tree, and this script is a child of the track-web server
# process, so it dies there. Anything after `pm2 restart` may never run. A new
# subdomain's site block is only loaded by `caddy reload`, so it must come first.
# A failed reload is logged and the deploy goes on, so the app still restarts.
step "caddy reload"
if caddy reload --config "${APP_DIR}/Caddyfile" --adapter caddyfile; then
  done_step "caddy reload"
else
  log "ERROR: caddy reload failed (exit $?); new site blocks are not loaded until it succeeds"
fi

step "pm2 save"
pm2 save
done_step "pm2 save"

# Written only now, so /api/version reports a commit once its clients are live.
# It can't go after pm2 restart (see above): this script may be dead by then.
# Renamed into place because the running server reads it on every request.
step "version.json"
BUILD_TIME=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
printf '{"sha":"%s","commitTime":"%s","buildTime":"%s"}\n' "$SHA" "$COMMIT_TIME" "$BUILD_TIME" > "${APP_DIR}/version.json.tmp"
mv "${APP_DIR}/version.json.tmp" "${APP_DIR}/version.json"
done_step "version.json"

# Last step. Its COMPLETED line and "Deploy complete" may be cut off, because
# pm2 treekill kills this script along with the app. The lines above are the record.
step "pm2 restart"
pm2 restart ecosystem.config.cjs --update-env || pm2 start ecosystem.config.cjs
done_step "pm2 restart"

log "=== Deploy complete ==="
