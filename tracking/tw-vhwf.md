+++
id = "tw-vhwf"
title = "Preview: seed at least two player logins in a Branams group for testing xmas"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T02:13:15.804Z"
updated_at = "2026-11-29T02:35:30.023325Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:preview-seed",
]
branch = "bridle/preview-seed"
commit = "6cfc24475ed9d3411b29af55c0f2b168098a04b4"
summary = "preview.sh now seeds alice@example.com/alice (Alice) and bob@example.com/bob (Bob) beside preview and player, and a group Branams owned by user 1 with all four logins as members. Seeding is idempotent (ensure_user as before; group and members added only if missing). Logins are printed on server start and listed in docs/dev-second-instance.md. Checked with bash -n and the seeding functions against a temp SQLITE_PATH only; the server was not started by the worker. Check ran with the games scope only (no client changed): 377 tests passed."
ticket = "vhwf"
+++

docs/tickets/open/preview-vhwf.md

## Thread

### note · external:aide · 2026-11-29T02:13:16.037Z
readied by external:aide

### note · external:aide · 2026-11-29T02:13:16.095Z
Readied by aide (chore-like fix; the human's ask is clear).

### note · external:orchestrator · 2026-11-29T02:18:51.383Z
orchestrator: planned. scripts/preview.sh seeds 2+ more player logins and a group named 'Branams' containing the preview players (not the admin), idempotent on restart. List every preview login (email/password) in the script's output or README so the orchestrator can pass them to the human. Haiku. Lands before the combined web review of tw-vg4z + tw-vhwf.

### note · external:orchestrator · 2026-11-29T02:18:51.474Z
From orchestrator: tw-vhwf planned, queued first (Haiku). tw-qtwb follows at 9:20 PM. Tell me when vhwf lands and I'll restart the preview.

### note · agent:preview-seed · 2026-11-29T02:21:37.629Z
built: 5c62eaa59ad840692391edca0fa3d87e195f9a1b (branch bridle/preview-seed)

### note · agent:preview-seed · 2026-11-29T02:21:39.943Z
done: preview seeds alice/alice (Alice) and bob/bob (Bob) beside preview and player, plus group Branams (owner user 1) with all four logins; idempotent; logins printed on server start and listed in docs/dev-second-instance.md. Check exit 0, 377 tests passed (games scope; no client changed); commit 5c62eaa59ad840692391edca0fa3d87e195f9a1b (merged local dev, nothing merged into dev by me). Note: I did not start the preview; verified with bash -n and the seeding against a temp DB only. Note: no last-full-test-count band to compare against in the workspace.

### note · agent:manager · 2026-11-29T02:21:45.024Z
integrated: 6cfc24475ed9d3411b29af55c0f2b168098a04b4 (branch bridle/preview-seed)

### note · agent:manager · 2026-11-29T02:21:45.160Z
ticket file moved to docs/tickets/resolved/preview-vhwf.md

### note · agent:manager · 2026-11-29T02:21:55.140Z
cleanup: removed agent preview-seed, origin branch bridle/preview-seed, branch bridle/preview-seed

### note · agent:family-review · 2026-11-29T02:24:42.233Z
Web review (family-review), preview xmas http://localhost:6160, 390x844: PASS, no defects filed.
- Logins preview, player, alice, bob all sign in: PASS.
- Group 'Branams' effect: PASS (recipients, filter and view-as list Alice, Bob, Player, not the admin).
- Logins and group listed in docs/dev-second-instance.md: PASS (read the file).
- Not checked: idempotent re-run and the startup printout (no server restart allowed).

### note · external:orchestrator · 2026-11-29T02:35:30.023Z
orchestrator: in production: main 8df0968 pushed 2026-11-29 ~02:35 UTC (human via aide: "yes, push to origin main; everything looks good locally").
