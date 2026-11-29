#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${TMUX:-}" ]]; then
  echo "Error: must be run inside a tmux session"
  exit 1
fi

DIR="$(cd "$(dirname "$0")" && pwd)"
ORIGIN="$TMUX_PANE"

tmux set-window-option pane-border-status top

# Split right: time frontend
tmux split-window -h -c "$DIR"
tmux send-keys "npm run dev -w client-time" Enter

# Split bottom-right: watch frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-watch" Enter

# Split bottom-right: proto frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-proto" Enter

# Split bottom-right again: trips frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-trips" Enter

# Split bottom-right again: play frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-play" Enter

# Split bottom-right again: games frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-games" Enter

# Split bottom-right again: admin frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-admin" Enter

# Split for me frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-me" Enter

# Split for home frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-home" Enter

# Split for talks frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-talks" Enter

# Split for xmas frontend
tmux split-window -v -c "$DIR"
tmux send-keys "npm run dev -w client-xmas" Enter

# Split for caddy
tmux split-window -v -c "$DIR"
tmux select-pane -T "caddy"
tmux send-keys "caddy run --config Caddyfile.local" Enter

# Return to original pane: backend
tmux select-pane -t "$ORIGIN"
tmux send-keys "npm run dev" Enter
