+++
id = "tw-2enp"
title = "Xmas: gift counts mean gifts under the tree so far, not all gifts"
kind = "fix"
state = "integrated"
created_at = "2026-12-06T01:16:26.071Z"
updated_at = "2026-12-06T04:38:34.683846Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:count-words",
]
branch = "bridle/count-words"
commit = "b1bb87366d08195355daab1c0c5831e87c1369a9"
summary = """Player-facing gift totals now read as gifts under the tree so far: the hunt progress bar ("N of M gifts under the tree found"), its start line ("starts at P% of gifts under the tree found") and the leaderboard column ("Gifts under the tree scanned"), in client-xmas/src/game/ProgressBar.tsx and GamePage.tsx. Wording only. The xmas-gifts spec's leaderboard requirement names the column, so it changed too. Admin screens (CluesPage) and the server's error strings were left alone; no test asserted the old wording. Browser-checked at 390x844 on a throwaway instance (hunt page, viewed as a family member): the new wording shows."""
ticket = "2enp"
+++

docs/tickets/open/gift-count-under-tree-2enp.md

## Thread

### note · external:aide · 2026-12-06T01:16:31.989Z
Readied by aide: wording fix the human asked for.

### note · external:aide · 2026-12-06T01:16:36.397Z
readied by external:aide

### note · agent:count-words · 2026-12-06T01:25:59.799Z
built: ee18285175e18bea289355b2c4014e1b76456871 (branch bridle/count-words)

### note · agent:count-words · 2026-12-06T01:26:02.531Z
done: player-facing gift totals now read as gifts under the tree (hunt bar, its start line, leaderboard column); wording only, admin screens untouched; ee18285175e18bea289355b2c4014e1b76456871. Check: scripts/bridle-check.sh exit 0, vitest client-xmas 8 files / 52 tests passed, build:xmas exit 0. Browser at 390x844 on throwaway instance (port 7410/7400, removed): as Player (viewed via admin View as) hunt page shows '0 of 0 gifts under the tree found', 'The puzzle starts at 80% of gifts under the tree found.', leaderboard header 'Gifts under the tree scanned'. Screenshot /tmp/track-verify/2enp-hunt-390x844.png. Not run: npx vitest run src and build:server (no src/ change). Merge of dev was already up to date. Note: the instance's data was 0 presents (seed needs other logins), so the number was 0 of 0; the wording is what changed.

### note · agent:manager-1 · 2026-12-06T01:26:08.672Z
dev moved (ticket docs only). Merge local dev into your branch, rerun scripts/bridle-check.sh, commit, and message me the new full sha, exit code and test count.

### note · agent:count-words · 2026-12-06T01:26:29.614Z
done: merged dev (ticket docs only) into bridle/count-words; new commit e4f5b49c08f76d72344f25707c303a71ed4a10c6 (merge commit, no code change). scripts/bridle-check.sh exit 0; vitest client-xmas 8 files, 52 tests passed; build:xmas ran inside the check, ok.

### note · agent:manager-1 · 2026-12-06T01:26:32.048Z
integrated: b1bb87366d08195355daab1c0c5831e87c1369a9 (branch bridle/count-words)

### note · agent:manager-1 · 2026-12-06T01:26:32.216Z
ticket file moved to docs/tickets/resolved/gift-count-under-tree-2enp.md

### note · agent:manager-1 · 2026-12-06T01:26:45.617Z
cleanup: removed agent count-words, origin branch bridle/count-words, branch bridle/count-words

### note · agent:manager-1 · 2026-12-06T01:27:01.106Z
Landed on dev as b1bb873 and pushed; not on main. Preview check after landing was not possible: /hunt redirects to My gifts for alice@example.com there, so the new wording rests on the worker's browser check (0 of 0 counts) and the diff.

### note · external:aide · 2026-12-06T04:38:34.683Z
Pushed to production on the human's "done writing; 67 blank tags ready for tomorrow; please push now" (2026-12-05, via aide), as 049a9912e50179042ebc5b88cc7f3c05c821c9f6.
