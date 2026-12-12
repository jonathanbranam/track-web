#!/usr/bin/env bash
# Preview instance: server + every client on dev port + 100, own SQLite.
# Usage: scripts/preview.sh start|stop|restart|status [app]   (app: server or a client name)
#        scripts/preview.sh seed   (always refused: the human's content is in the preview database)
# Stop kills only the pid in its pidfile, after checking its command line.
set -u
cd "$(dirname "$0")/.."

DIR=.agent-instance/preview
PORTS=packages/config/preview-ports.json
APPS="server time watch proto trips play games admin me home talks xmas"
API=http://localhost:3100

cmd=${1:-}
only=${2:-}
# Before anything else happens. No flag, variable or prompt gets past this.
if [ "$cmd" = seed ]; then
  echo "Refused: the human is using the preview to test real production puzzles. Do not wipe or re-seed it, and do not work around this. If you think it must be reset, stop and ask the human." >&2
  exit 1
fi
mkdir -p "$DIR"

port_of() { sed -n "s/.*\"$1\": *\([0-9]*\).*/\1/p" "$PORTS"; }
alive() { [ -n "${1:-}" ] && kill -0 "$1" 2>/dev/null; }
pid_of() { cat "${DIR:?}/${1:?}.pid" 2>/dev/null; }
drop_pidfile() { rm -f "${DIR:?}/${1:?}.pid"; }
# Marker that must appear in the pid's command line for it to be ours.
marker_of() { if [ "$1" = server ]; then echo "src/index.ts"; else echo "client-$1/vite.config.ts"; fi; }
is_ours() { ps -o command= -p "$1" 2>/dev/null | grep -qF -- "$(marker_of "$2")"; }

# Create a preview login unless it exists. Order matters: the first is user 1 (admin).
ensure_user() {
  local email=$1 password=$2 name=$3
  if SQLITE_PATH=$DIR/preview.db npx tsx scripts/admin.ts users:create "$email" "$password" --name "$name" \
      > "$DIR/user.log" 2>&1; then
    echo "created preview login $email / $password"
  else
    grep -q 'already exists' "$DIR/user.log" || { echo "user creation failed, see $DIR/user.log"; return 1; }
  fi
}

# Seeded logins, one per line: email password name. The first is user 1 (admin).
PREVIEW_LOGINS="preview@example.com preview Preview
player@example.com player Player
alice@example.com alice Alice
bob@example.com bob Bob"

# Make sure the group "Branams" (owned by user 1) exists and holds every seeded login.
# Adds what is missing; leaves other groups and members alone. Uses better-sqlite3 from the repo.
ensure_branams() {
  local emails
  emails=$(echo "$PREVIEW_LOGINS" | awk '{print $1}' | paste -sd, -)
  PREVIEW_DB=$DIR/preview.db PREVIEW_EMAILS=$emails node - <<'JS' || { echo "Branams group seeding failed"; return 1; }
const Database = require("better-sqlite3");
const db = new Database(process.env.PREVIEW_DB);
const emails = process.env.PREVIEW_EMAILS.split(",");
let group = db.prepare("SELECT id FROM groups WHERE name = 'Branams' AND created_by_user_id = 1 ORDER BY id LIMIT 1").get();
if (!group) {
  const id = Number(db.prepare("INSERT INTO groups (name, created_by_user_id) VALUES ('Branams', 1)").run().lastInsertRowid);
  group = { id };
  console.log("created group Branams");
}
const add = db.prepare("INSERT OR IGNORE INTO group_members (group_id, user_id) SELECT ?, id FROM users WHERE email = ?");
for (const email of ["preview@example.com", ...emails]) {
  if (add.run(group.id, email).changes) console.log(`added ${email} to group Branams`);
}
db.close();
JS
}

print_logins() {
  echo "preview logins (password in brackets):"
  echo "$PREVIEW_LOGINS" | while read -r email password name; do
    echo "  $email / $password  ($name)"
  done
}

start_app() {
  local app=$1 port pid
  port=$(port_of "$app")
  pid=$(pid_of "$app")
  if [ "$app" = server ]; then
    while read -r email password name; do
      ensure_user "$email" "$password" "$name" || return 1
    done <<< "$PREVIEW_LOGINS"
    ensure_branams || return 1
    print_logins
  fi
  if alive "$pid" && is_ours "$pid" "$app"; then echo "$app: already running ($pid)"; return; fi
  if [ "$app" = server ]; then
    # development opens the dev-only API (xmas history reset).
    NODE_ENV=development PORT=$port SQLITE_PATH=$DIR/preview.db npx tsx src/index.ts > "$DIR/server.log" 2>&1 &
  else
    VITE_DEV_PORT=$port VITE_API_TARGET=$API \
      npx vite --host --config "client-$app/vite.config.ts" "client-$app" > "$DIR/$app.log" 2>&1 &
  fi
  echo $! > "$DIR/$app.pid"
  echo "$app: started on $port (pid $!)"
}

stop_app() {
  local app=$1 pid
  pid=$(pid_of "$app")
  if ! alive "$pid"; then echo "$app: not running"; drop_pidfile "$app"; return; fi
  if ! is_ours "$pid" "$app"; then
    echo "$app: pid $pid is not the preview process; leaving it, removing stale pidfile"
    drop_pidfile "$app"; return
  fi
  kill "$pid" && echo "$app: stopped ($pid)"
  drop_pidfile "$app"
}

status_app() {
  local app=$1 pid
  pid=$(pid_of "$app")
  if alive "$pid" && is_ours "$pid" "$app"; then echo "$app: running on $(port_of "$app") (pid $pid)"
  else echo "$app: stopped"; fi
}

apps=$APPS
if [ -n "$only" ]; then
  case " $APPS " in *" $only "*) apps=$only ;; *) echo "unknown app: $only"; exit 2 ;; esac
fi

case "$cmd" in
  start)   for a in $apps; do start_app "$a"; done ;;
  stop)    for a in $apps; do stop_app "$a"; done ;;
  restart) for a in $apps; do stop_app "$a"; done; for a in $apps; do start_app "$a"; done ;;
  status)  for a in $apps; do status_app "$a"; done ;;
  *) echo "usage: $0 start|stop|restart|status [app]"; exit 2 ;;
esac
