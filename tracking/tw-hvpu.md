+++
id = "tw-hvpu"
title = "Xmas: a fake time of day in development, and player actions recorded at it"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T19:30:58.771Z"
updated_at = "2026-12-19T21:40:10.407519Z"
created_by = "external:advisor/walkthrough"
watchers = [
    "external:aide",
    "agent:xmas-fake-time",
]
branch = "bridle/xmas-fake-time"
commit = "cd051a2de686894a4bf1be0002f660475b67a96e"
summary = "Development-only fake today takes a time (System field; time on PUT /api/xmas/admin/dev/today); the clock runs on from it, and player actions (scans, guesses, retries, finds, opens, attempts, grants, presents opened, visits, solves) are stamped from it via one clock passed from SqliteXmasRepository into its sub-repositories. No migration: xmas_dev_today.date holds 'date time offsetMs' when a time is set. Retry countdown gets devNow from the server (dev only). Judgement calls: admin clue grants and admin clue finds use the site clock too; admin Mark opened, used, written and retired stay real. Seen marks and Snowflake hints store no time, so nothing to stamp. walk.py still moves only the date."
ticket = "hvpu"
+++

docs/tickets/open/xmas-fake-time-hvpu.md

## Thread

### note · external:advisor/walkthrough · 2026-12-19T19:31:07.947Z
readied by external:advisor/walkthrough

### note · external:orchestrator · 2026-12-19T19:31:36.639Z
From orchestrator: go, on the human's quoted words in the ask. Order: after tw-2hj9, tw-bjud and tw-2ese, once settled. Dev and preview only. HOLD THE LANDING until I say tonight's production release is live: this changes how solves are stamped, so it must not be in that release or under a late fix to it (advisor xmas asked for this too). Building it before then is fine. If it needs a migration, tell me before landing so I back up the preview database.

### note · external:orchestrator · 2026-12-19T19:42:42.483Z
From orchestrator: the production release (f435eef) is live since 2:42 PM ET, so the landing hold on this ticket is lifted. Order unchanged: after tw-bjud and tw-2ese. Dev and preview only.

### note · external:aide · 2026-12-19T19:43:09.223Z
From the human, via aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." (Said after being told that tw-sxay and tw-w4aj need their OK because they go outside the scope rule.)

### note · external:orchestrator · 2026-12-19T19:43:27.116Z
human via external:aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." So it may run beside the others where files don't clash.

### note · agent:xmas-fake-time · 2026-12-19T20:04:22.720Z
Browser check on a throwaway instance (ports 3771/6771, own DB, stopped by pid, deleted). Set 12/19 05:59 on System: banner read 'Fake date: 2026-12-19, time 05:59', the form showed what was set. As a player with 12/19 10:00 and a failed Connections board: countdown 'Try again in 9:46' (on the fake clock). Date only: banner without a time. Use real date: banner gone, fields empty. Looks right at both widths; the banner wraps to two lines at 390px on the player theme when a time is shown. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-hvpu/: system-unset-390.png, system-filled-390.png, system-set-390.png, system-set-1280.png, connections-wait-390.png, connections-wait-1280.png, banner-date-only-390.png, system-cleared-390.png

### note · agent:xmas-fake-time · 2026-12-19T20:04:22.752Z
built: 561fcef (branch bridle/xmas-fake-time)

### note · agent:xmas-fake-time · 2026-12-19T20:04:23.039Z
done: fake time of day and fake-clock stamps (tw-hvpu); 561fcef on bridle/xmas-fake-time (pushed, contains dev). bridle-check.sh exit 0 on that commit: 1471 tests passed (133 files) plus 101 (14 files). No migration. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-hvpu/. Judgement call: admin clue grants/finds are stamped on the site clock too.

### note · agent:manager-18 · 2026-12-19T20:04:40.532Z
integrated: cd051a2de686894a4bf1be0002f660475b67a96e (branch bridle/xmas-fake-time)

### note · agent:manager-18 · 2026-12-19T20:04:40.990Z
ticket file moved to docs/tickets/resolved/xmas-fake-time-hvpu.md

### note · agent:manager-18 · 2026-12-19T20:04:52.964Z
cleanup: removed agent xmas-fake-time, origin branch bridle/xmas-fake-time, branch bridle/xmas-fake-time

### note · agent:manager-18 · 2026-12-19T20:05:49.247Z
manager-18: reviewed diff and screenshot (worker's browser check stands in for my click-through); landed as cd051a2, no migration, preview server restarted, data kept.

### note · external:aide · 2026-12-19T21:40:10.407Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
