#!/usr/bin/env bash
# Throwaway copy of the preview for the xmas walkthrough. Server 3200, site 6260.
#   copy.sh fresh            stop, take a new copy of the preview's database, start
#   copy.sh start|stop|status
#   copy.sh save <name>      save the copy's database (e.g. after-12-17)
#   copy.sh restore <name>   go back to a saved one and start
#   copy.sh saves
#   copy.sh code <commit>   stop, and use that commit's code from now on
# Reads the preview's database read-only and never writes to it.
set -euo pipefail
cd "$(dirname "$0")/../../.."

DIR=.agent-instance/walkthrough
DB=$DIR/walkthrough.db
SAVES=$DIR/saves
CODE=$DIR/code
ROOT=$PWD
SOURCE=.agent-instance/preview/preview.db
API_PORT=3200
WEB_PORT=6260
mkdir -p "$SAVES"

marker() { if [ "$1" = server ]; then echo "src/index.ts"; else echo "walkthrough/web.mjs"; fi; }
running() {
  local pid
  pid=$(cat "$DIR/$1.pid" 2>/dev/null) || return 1
  ps -o command= -p "$pid" 2>/dev/null | grep -qF -- "$(marker "$1")"
}
wait_for() {
  for _ in $(seq 1 60); do
    if curl -s -o /dev/null "$1"; then return 0; fi
    sleep 0.5
  done
  echo "no answer from $1; see the logs in $DIR" >&2
  return 1
}
free_port() {
  if lsof -nP -iTCP:"$1" -sTCP:LISTEN >/dev/null; then echo "port $1 is in use by something else" >&2; exit 1; fi
}
start() {
  [ -d "$CODE" ] || { echo "no code yet: run code <commit>" >&2; exit 1; }
  [ -f "$DB" ] || { echo "no database yet: run fresh" >&2; exit 1; }
  if ! running server; then
    free_port $API_PORT
    (cd "$CODE" && NODE_ENV=development PORT=$API_PORT SQLITE_PATH=$ROOT/$DB exec nohup node --import tsx src/index.ts) >"$DIR/server.log" 2>&1 &
    echo $! >"$DIR/server.pid"
  fi
  if ! running web; then
    free_port $WEB_PORT
    (cd "$CODE" && VITE_DEV_PORT=$WEB_PORT VITE_API_TARGET=http://localhost:$API_PORT WT_ROOT=$ROOT exec nohup node "$ROOT/docs/xmas/walkthrough/web.mjs") >"$DIR/web.log" 2>&1 &
    echo $! >"$DIR/web.pid"
  fi
  wait_for "http://localhost:$API_PORT/api/version"
  wait_for "http://localhost:$WEB_PORT/"
  status
}
stop_one() {
  if running "$1"; then
    local pid
    pid=$(cat "$DIR/$1.pid")
    kill "$pid"
    for _ in $(seq 1 20); do kill -0 "$pid" 2>/dev/null || break; sleep 0.25; done
    if kill -0 "$pid" 2>/dev/null; then echo "$1 ($pid) did not stop" >&2; exit 1; fi
  fi
  rm -f "$DIR/$1.pid"
}
stop() { stop_one server; stop_one web; }
drop_db() { rm -f "$DB" "$DB-wal" "$DB-shm"; }
status() {
  for p in server web; do if running $p; then echo "$p: running ($(cat "$DIR/$p.pid"))"; else echo "$p: stopped"; fi; done
  echo "code: $(cat "$DIR/commit" 2>/dev/null || echo none), copied: $(cat "$DIR/copied" 2>/dev/null || echo never)"
}
save_path() {
  [[ "${1:-}" =~ ^[A-Za-z0-9._-]+$ ]] || { echo "give a name: letters, digits, . _ -" >&2; exit 2; }
  echo "$SAVES/$1.db"
}

case "${1:-}" in
  fresh)
    stop; drop_db
    sqlite3 -readonly "$SOURCE" ".backup '$DB'"
    [ "$(sqlite3 "$DB" 'PRAGMA integrity_check')" = ok ] || { echo "the copy is damaged" >&2; exit 1; }
    TZ=America/New_York date '+%Y-%m-%d %H:%M ET' >"$DIR/copied"
    start ;;
  start) start ;;
  stop) stop; status ;;
  status) status ;;
  save) f=$(save_path "${2:-}"); sqlite3 "$DB" ".backup '$f'"; echo "saved $f" ;;
  restore)
    f=$(save_path "${2:-}"); [ -f "$f" ] || { echo "no save $f" >&2; exit 1; }
    stop; drop_db; cp "$f" "$DB"; start ;;
  code)
    sha=$(git rev-parse --verify --short "${2:?give a commit}^{commit}")
    stop; rm -rf "${CODE:?}"; mkdir -p "$CODE"
    git archive "$sha" | tar -x -C "$CODE"
    ln -s "$ROOT/node_modules" "$CODE/node_modules"
    echo "$sha" >"$DIR/commit"; status ;;
  saves) ls -l "$SAVES" ;;
  *) sed -n '2,10p' "$0"; exit 2 ;;
esac
