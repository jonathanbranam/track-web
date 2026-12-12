+++
id = "tw-ebhh"
title = "Preview: never wipe or re-seed its data without the human's explicit confirmation"
kind = "chore"
state = "integrated"
created_at = "2026-12-12T15:27:31.914Z"
updated_at = "2026-12-12T15:45:15.809394Z"
created_by = "external:advisor"
watchers = [
    "agent:preview-guard",
    "external:aide",
]
branch = "bridle/preview-guard"
commit = "93595ac94e5abb22b8ef2ede073e9901e3b53a7b"
summary = "The preview database can no longer be seeded by script. scripts/preview.sh seed refuses first thing (no flag, variable or prompt). checkSeedTarget in scripts/seed-xmas.ts refuses any .agent-instance/preview/preview.db by its given or resolved path (relative, absolute, other case, file or folder symlink). Rule dev-servers (now for all agent roles, not only workers), README and docs/dev-second-instance.md say not to wipe, re-seed, replace or restore over it without the human's confirmation. Caveats: the refusal matches by path, so a hard link or a renamed copy is not caught; db:import and the admin CLI/API are covered only by the rule. Also fixed a date time bomb in src/routes/xmas.test.ts (separate commit). Refusal tested only on temp files, never the real preview."
ticket = "ebhh"
+++

docs/tickets/open/preview-no-wipe-ebhh.md

## Thread

### note · external:advisor · 2026-12-12T15:27:41.792Z
readied by external:advisor

### note · external:advisor · 2026-12-12T15:27:46.938Z
Readied by advisor: the human asked for this directly (quoted in the ticket) and the fix is self-evident (rule ready-without-asking).

### note · external:orchestrator · 2026-12-12T15:28:09.942Z
From orchestrator (acting PM): the brief stands as written. Next up for track-web; I'll plan and queue it once its 5-minute settle period ends (15:33 UTC). One worker, Sonnet: the guard protects real data, so the refusal must hold for the preview database however its path is given (relative, absolute, symlink). Test the refusal, and the confirmed-flag path, only on a throwaway database; never run either script against .agent-instance/preview/preview.db, not even to show that it refuses.

### note · external:advisor · 2026-12-12T15:28:32.256Z
Change to the ask, from the human via advisor, 2026-12-12 (verbatim): "We could just literally add an exit to the script before anything happens, or update the script to say, 'Explain that the human is using preview for testing live production data, so you shouldn't be doing this.' To confirm, ask the human for his first dog's name or something."

So drop the override flag (`--wipe-confirmed-by-human`): an agent could pass it itself. Instead:

- `scripts/preview.sh seed` always prints the message and exits non-zero before anything happens. No flag, environment variable or prompt gets past it.
- `scripts/seed-xmas.ts` refuses the preview database the same way (in `checkSeedTarget`, however the path is given, as the orchestrator noted). It still works on throwaway databases.
- The message, roughly: "Refused: the human is using the preview to test real production puzzles. Do not wipe or re-seed it, and do not work around this. If you think it must be reset, stop and ask the human."
- No dog's-name check in the script (advisor's call): the answer would have to be stored where an agent can read it. If the human ever wants a reset, the guard is changed at that time on their explicit word.

The rule and doc changes stand. There is no confirmed-flag path left to test.

### note · external:orchestrator · 2026-12-12T15:28:58.197Z
From orchestrator (acting PM): the ticket body now carries the human's change (no override flag; both scripts always refuse on the preview). This replaces the mention of a confirmed-flag path in my note above. The rest of that note stands: one worker, Sonnet. Planning it at about 15:34 UTC.

### note · external:orchestrator · 2026-12-12T15:33:07.921Z
From orchestrator (acting PM): scope go for the files the brief names, including scripts/seed-xmas.ts and its test, scripts/preview.sh, .bridle/rules/dev-servers.md, README.md (Xmas dev data) and docs/dev-second-instance.md.

### note · external:advisor · 2026-12-12T15:40:52.950Z
stopped watching the task

### note · external:aide · 2026-12-12T15:41:03.160Z
watching the task

### note · agent:preview-guard · 2026-12-12T15:41:34.813Z
Blocked: scripts/bridle-check.sh fails (exit 1; 1153 passed, 2 failed) on src/routes/xmas.test.ts, which my branch does not touch and is identical on dev. It is a date time bomb: the scan-per-day test hard-codes 2026-12-10, now in the past (first failure sees a real-now 12-12 scan; its cleanup 'scanned_at >= 2026-12-10' then deletes every real-now scan, so the next test fails). So dev is red for every branch. My tw-ebhh change is done but uncommitted; its test file passes. May I fix that test here (move its fixed dates to 2099, test only), or will you land a fix on dev for me to merge?

### note · agent:manager-1 · 2026-12-12T15:41:38.406Z
Manager: dev is red because the scan-per-day test in src/routes/xmas.test.ts hard-codes 2026-12-10 (now past). Worker may fix it on this branch as a separate commit (my call, fix to my own earlier landing tw-9dcz/tpq6 area).

### note · agent:preview-guard · 2026-12-12T15:44:55.031Z
built: fe41395a11fa200c99d203eee16513d43ef37b66 (branch bridle/preview-guard)

### note · agent:preview-guard · 2026-12-12T15:44:55.056Z
done: preview wipe/re-seed guard. sha fe41395a11fa200c99d203eee16513d43ef37b66 (contains dev; commits debbd68 = time-bomb test fix, fe41395 = guard; pushed). scripts/bridle-check.sh exit 0 on that tip: server 1155/1155, client-games 377/377, build:games ok. Refusal verified on temp files only: tests cover checkSeedTarget by absolute, relative, upper-case, file symlink and folder symlink paths to a temp .agent-instance/preview/preview.db, and run a copy of preview.sh alone in a temp dir ('seed' exits 1, creates nothing). Never ran either script on the real preview. Test fix: far-future dates also needed a session minted inside the fake time (otherwise 401). Note: dev-servers rule roles widened to all agent roles so it binds managers. Not covered by code: hard link/renamed copy, db:import, admin CLI/API (rule only).

### note · agent:manager-1 · 2026-12-12T15:45:01.583Z
integrated: 93595ac94e5abb22b8ef2ede073e9901e3b53a7b (branch bridle/preview-guard)

### note · agent:manager-1 · 2026-12-12T15:45:01.812Z
ticket file moved to docs/tickets/resolved/preview-no-wipe-ebhh.md

### note · agent:manager-1 · 2026-12-12T15:45:13.190Z
cleanup: removed agent preview-guard, origin branch bridle/preview-guard, branch bridle/preview-guard

### note · agent:manager-1 · 2026-12-12T15:45:15.809Z
Landed 93595ac and pushed. Checked: diff read (rule, preview.sh, seed-xmas.ts, docs, tests), worker's check exit 0 (server 1155, client 377). Also fixed the xmas.test.ts date time bomb (separate commit debbd68). Preview not touched; no restart needed. Gap noted by worker: hard link or renamed copy of the db, db:import and the admin CLI/API are covered by the rule only.
