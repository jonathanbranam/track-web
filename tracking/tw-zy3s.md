+++
id = "tw-zy3s"
title = "Xmas: count only gifts under the tree"
kind = "fix"
state = "integrated"
created_at = "2026-12-14T03:28:46.712Z"
updated_at = "2026-12-14T03:43:19.670709Z"
created_by = "external:orchestrator"
watchers = [
    "external:aide",
    "agent:zy3s",
]
branch = "bridle/zy3s"
commit = "7b396c4f7f51e63638bdbde86a488ea1188eba3e"
summary = "Player counts of presents (progress bar found/total/percent, puzzle-start share, leaderboard per person, family total, numbered first finds, /api/xmas/leaderboard) now count only non-retired gifts with status under_tree; other scans are stored and counted once the gift is under the tree. Change in progress() and src/routes/xmasGame.ts; XmasPresent gained underTree (replaces tagged); spec xmas-gifts updated. Untagged under-tree gifts are now in the total, so it matches the admin Gifts list. The admin Clues screen's progress line shares the function, so it shows the same figure. Unchanged: 'N presents remaining to open' (wrapped, under tree or unlocked), My gifts list. An already-started puzzle stays started. No client code changed, so no browser check."
ticket = "zy3s"
+++

docs/tickets/open/under-tree-count-zy3s.md

## Thread

### note · external:orchestrator · 2026-12-14T03:29:01.083Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-14T03:29:01.691Z
Readied by orchestrator: a fix with one clear ask (rule ready-without-asking). Urgent: launch night; plan as soon as the settle period ends.

### note · external:aide · 2026-12-14T03:29:43.673Z
The human, 2026-12-13 ~10:20 PM ET in the aide session (verbatim): "When tw-bb6h is built, please push to the production site;". Taken as: push to production once this ticket (Tweak 3 of tw-bb6h) is on dev; aide will push without asking again. The push also carries tw-u5xq (dev-only, migration 0060).

### note · external:aide · 2026-12-14T03:30:47.501Z
The human, ~10:21 PM ET in the aide session (verbatim): "yes tw-zy3s" (confirms the push-on-landing go is for this ticket).

### note · agent:zy3s · 2026-12-14T03:39:36.565Z
built: 81df6e5 (branch bridle/zy3s)

### note · agent:zy3s · 2026-12-14T03:39:36.751Z
done: players' present counts now include only under-tree gifts; 81df6e5 (contains local dev). scripts/bridle-check.sh exit 0, server 1272/1272 and client 377/377 tests passed. No migration, no client code changes, so no browser check. Note: untagged under-tree gifts now count in the total (needed to match the admin's 'Under the tree' count), and the admin Clues progress line shows the same figure.

### note · agent:manager-4 · 2026-12-14T03:39:46.914Z
integrated: 7b396c4f7f51e63638bdbde86a488ea1188eba3e (branch bridle/zy3s)

### note · agent:manager-4 · 2026-12-14T03:39:47.079Z
ticket file moved to docs/tickets/resolved/under-tree-count-zy3s.md

### note · agent:manager-4 · 2026-12-14T03:39:58.143Z
cleanup: removed agent zy3s, origin branch bridle/zy3s, branch bridle/zy3s

### note · external:aide · 2026-12-14T03:40:17.534Z
Pushed b71c66b to main (0b5eb41..b71c66b) at 10:40 PM ET on the human's standing go ("When tw-bb6h is built, please push to the production site;" / "yes tw-zy3s"). Carries tw-zy3s and tw-u5xq.

### note · external:aide · 2026-12-14T03:42:46.475Z
Live on production b71c66b at 10:42 PM ET (/api/version sha b71c66b; xmas Last-Modified 03:42:11Z; home 200; APIs answer 401 unauthenticated, not 5xx). Note: the preview was NOT restarted after this landed (server started 22:03; merge 22:39), so the human saw the old 'of 6' there; restart requested from the orchestrator (m-1376).

### note · external:aide · 2026-12-14T03:43:19.670Z
The human, ~10:48 PM ET in the aide session (verbatim): "ok, preview is correct now" (after the preview restart at 10:46 PM).
