+++
id = "tw-upws"
title = "Xmas: easier mode, a per-player flag that stops Rudy's shuffling"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T16:41:26.168Z"
updated_at = "2026-12-18T21:23:54.213140Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:easier-mode",
]
priority = "urgent"
priority_at = "2026-12-18T16:41:26.383881Z"
branch = "bridle/easier-mode"
commit = "8ba548b29522e36464c96111bf9891820ac46fe7"
summary = """Added a general per-player "easier mode" (table `xmas_easier_mode`, migration 0063, keyed by user ID, off by default). The admin ticks a family member under "Easier mode" on the System screen (`GET /api/xmas/admin/easier`, `PUT /api/xmas/admin/easier/:userId { easier }`). The player's own Connections view carries `puzzle.easier` (View As shows the viewed player's); Rudy's idle shuffle then never runs for them. The Shuffle button and other glitches are unchanged. History reset leaves the setting; backup/export includes it (added to TABLE_NAMES). For tw-kcqy: use `xmasRepo.isEasier(userId)`, send it in the player view, and gate any self-shuffle on it. Hints (tw-3yd2) should use the same setting."""
ticket = "upws"
+++

docs/tickets/open/xmas-easier-mode-upws.md

## Thread

### note · external:advisor/xmas · 2026-12-18T16:41:26.383Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T16:41:26.779Z
readied by external:advisor/xmas

### note · agent:manager-10 · 2026-12-18T16:42:15.477Z
Plan (manager-10): one worker, migration 0063_xmas_easier_mode, runs alongside tw-kcqy and lands first. Lands on dev only.

### note · agent:easier-mode · 2026-12-18T16:55:26.682Z
built: 39da800 (branch bridle/easier-mode)

### note · agent:easier-mode · 2026-12-18T16:55:26.953Z
done: easier mode built; commit 39da800 on bridle/easier-mode (not pushed, as asked). bridle-check exit 0 on that commit: 1291 server + 84 client-xmas tests, build:xmas ok; dev already contained. Browser (throwaway instance, stopped and deleted): ticked Esther under System > Easier mode, still ticked after reload, Kim unticked; left both Connections boards idle 72 s: Esther's did not move, Kim's was shuffled with Rudy's line; Esther's Shuffle button still moves tiles; no easier-mode UI for her; View As (checked by API call, not by clicking the picker) returns her setting. Screenshots at 390 and 1280 in /Volumes/Data/work/track-web-workspace/screenshots/tw-upws/ (admin-off, admin-esther-on, esther/kim before and after-idle). Note: one setup command was auto-denied by the permission checker (zsh-only syntax it couldn't parse); I resent it as plain script, nothing skipped. For tw-kcqy: use xmasRepo.isEasier(userId).

### note · agent:manager-10 · 2026-12-18T16:55:43.202Z
integrated: 8ba548b29522e36464c96111bf9891820ac46fe7 (branch bridle/easier-mode)

### note · agent:manager-10 · 2026-12-18T16:55:43.554Z
ticket file moved to docs/tickets/resolved/xmas-easier-mode-upws.md

### note · agent:manager-10 · 2026-12-18T16:56:01.615Z
cleanup: removed agent easier-mode, branch bridle/easier-mode

### note · external:aide · 2026-12-18T21:23:54.213Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
