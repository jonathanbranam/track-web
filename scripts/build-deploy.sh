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

step "version.json"
SHA=$(git rev-parse --short HEAD)
COMMIT_TIME=$(git log -1 --format=%cI)
BUILD_TIME=$(date -u '+%Y-%m-%dT%H:%M:%SZ')
printf '{"sha":"%s","commitTime":"%s","buildTime":"%s"}\n' "$SHA" "$COMMIT_TIME" "$BUILD_TIME" > "${APP_DIR}/version.json"
done_step "version.json"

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

step "build:time"
npm run build:time
done_step "build:time"

step "build:watch"
npm run build:watch
done_step "build:watch"

step "build:proto"
npm run build:proto
done_step "build:proto"

step "build:trips"
npm run build:trips
done_step "build:trips"

step "build:play"
npm run build:play
done_step "build:play"

step "build:games"
npm run build:games
done_step "build:games"

step "build:admin"
npm run build:admin
done_step "build:admin"

step "build:me"
npm run build:me
done_step "build:me"

step "build:home"
npm run build:home
done_step "build:home"

step "build:talks"
npm run build:talks
done_step "build:talks"

step "build:xmas"
npm run build:xmas
done_step "build:xmas"

step "build:server"
npm run build:server
done_step "build:server"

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

# Last step. Its COMPLETED line and "Deploy complete" may be cut off, because
# pm2 treekill kills this script along with the app. The lines above are the record.
step "pm2 restart"
pm2 restart ecosystem.config.cjs --update-env || pm2 start ecosystem.config.cjs
done_step "pm2 restart"

log "=== Deploy complete ==="
