#!/usr/bin/env bash
# Bridle's check: test and build only the clients this branch changed.
# No client changed (docs, specs): the games check. Exit status is the result.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

base=dev
git rev-parse --verify -q "$base" >/dev/null || base=main

changed=$( { git diff --name-only "$base"...HEAD; git diff --name-only HEAD; git ls-files --others --exclude-standard; } 2>/dev/null || true )

apps=()
for dir in client-*/; do
  app=${dir#client-}
  app=${app%/}
  if printf '%s\n' "$changed" | grep -q "^client-$app/"; then
    apps+=("$app")
  fi
done
if [ ${#apps[@]} -eq 0 ]; then
  apps=(games)
fi

echo "bridle-check: apps: ${apps[*]}"
# Type-check the server and scripts (root tsconfig) and each app, side by side: vitest and
# Vite don't, and a type error fails 'build:server' in the production deploy.
# Each is waited on by pid, so one failure fails the check (no 'wait -n' in bash 3.2).
echo "bridle-check: tsc (root ${apps[*]})"
npx tsc --noEmit &
pids=($!)
names=(root)
for app in "${apps[@]}"; do
  if [ -f "client-$app/tsconfig.app.json" ]; then
    npx tsc --noEmit -p "client-$app/tsconfig.app.json" &
    pids+=($!)
    names+=("client-$app")
  fi
done
failed=()
for i in "${!pids[@]}"; do
  wait "${pids[$i]}" || failed+=("${names[$i]}")
done
if [ ${#failed[@]} -gt 0 ]; then
  echo "bridle-check: tsc failed: ${failed[*]}" >&2
  exit 1
fi
# Vitest runs use at most this many forks, so a check does not take the whole machine.
# BRIDLE_VITEST_FORKS overrides it; minForks stays 1, so any value >= 1 works.
# Timed on a quiet machine (tw-tbb9, src run): cap 2 136 s, cap 4 74 s, cap 8 52 s, no cap 46 s.
forks=${BRIDLE_VITEST_FORKS:-8}
cap=(--poolOptions.forks.maxForks="$forks" --poolOptions.forks.minForks=1)
# Server tests (src/) run on every check (about 22 s): a branch that breaks them must not pass.
echo "bridle-check: vitest server (src), forks $forks"
npx vitest run src "${cap[@]}"
for app in "${apps[@]}"; do
  if [ -n "$(find "client-$app" -path '*/node_modules' -prune -o \( -name '*.test.ts' -o -name '*.test.tsx' \) -print -quit)" ]; then
    echo "bridle-check: vitest client-$app"
    npx vitest run "client-$app" "${cap[@]}"
  fi
  echo "bridle-check: build:$app"
  npm run "build:$app"
done
echo "bridle-check: ok (${apps[*]})"
