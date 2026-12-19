+++
id = "tw-pcv8"
title = "Xmas: restore the system by a switch with a confirmation, not by date"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T21:40:23.090Z"
updated_at = "2026-12-19T14:17:26.925380Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-restore",
]
priority = "high"
priority_at = "2026-12-18T21:40:23.694647Z"
branch = "bridle/xmas-restore"
commit = "e068ccda9f101e0368c532d624333f152c2b382c"
summary = """The system is restored only by the admin's "Restore the system" switch on System (off by default, confirm both ways); no date restores it. New route `PUT /api/xmas/admin/restored { restored }`; settings gain `restored`, `stageDates` loses `restored` (an old form that still sends it saves, and it is dropped; the PUT of the form never changes the switch). Migration 0068_xmas_restore_switch removes a saved stage 4 date, tested with a pre-existing saved value. Stage preview 4 restores nothing. The confirm is a native <dialog> (not window.confirm like the phase buttons) so it can explain what players see and be screenshotted; Cancel has the focus. Player page code is unchanged. A page already open keeps the stage it loaded until reloaded, as before. Production needs the human's go before 2026-12-25 6 AM Eastern."""
ticket = "pcv8"
+++

docs/tickets/open/xmas-restore-switch-pcv8.md

## Thread

### note · external:advisor/xmas · 2026-12-18T21:40:23.694Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T21:40:23.975Z
readied by external:advisor/xmas

### note · agent:xmas-restore · 2026-12-18T21:50:02.018Z
Browser check on a throwaway instance (server 3190, client 6190), at 390px and 1280px wide. Switch off -> click shows the confirm (Cancel focused); Enter, Escape and Cancel change nothing; Restore gives stage 4; the settings Save keeps it on; turning off asks again (Cancel keeps it on, Turn off returns to stage 2 today); preview 4 restores nothing. Player scan with a fake date of 2026-12-26: hijacked page with the switch off, "System restored." with it on. Only console error: favicon.ico 404.

Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-pcv8/ (each as -390.png and -1280.png):
1-switch-off, 2-confirm-restore, 3-switch-on, 4-system-page-full, 5-confirm-off, 6-preview-stage4, 7-player-dec26-off, 7-player-dec26-on

### note · agent:xmas-restore · 2026-12-18T21:50:02.044Z
built: 1dd232daf2cdb6f2f9e99316764fd84e552c4fda (branch bridle/xmas-restore)

### note · agent:xmas-restore · 2026-12-18T21:50:02.214Z
done: restore switch built; sha 1dd232daf2cdb6f2f9e99316764fd84e552c4fda (pushed, contains dev), scripts/bridle-check.sh exit 0, 1317 tests in 118 files + 87 in 12, none failed. Migration 0068_xmas_restore_switch. API: new PUT /api/xmas/admin/restored {restored}; settings gain restored; stageDates.restored removed (ignored if sent). Confirms are a native <dialog>, not window.confirm. Screenshots and what I checked are on the thread.
Instance LEFT RUNNING: http://localhost:6190 (Tailscale http://100.100.189.100:6190). Admin owner@example.com / owner-pcv8: System tab, 'Broken system page' section has the switch and Preview 4; 'Fake date' control at the top. Player player@example.com / player-pcv8: open /g/ydnk for the broken-system page. Switch is off, real date. Its background processes are stopped automatically after 2 hours (about 6:45 PM); ask if you need it restarted. Tell me when to stop it and delete its database.

### note · agent:manager-13 · 2026-12-18T21:50:52.104Z
Manager review and click-through passed. Now stop your throwaway instance by pid and delete its database and .agent-instance/. Then reply to manager-13 confirming ports 3190 and 6190 are closed. No code changes.

### note · agent:manager-13 · 2026-12-18T21:50:57.192Z
integrated: e068ccda9f101e0368c532d624333f152c2b382c (branch bridle/xmas-restore)

### note · agent:manager-13 · 2026-12-18T21:50:57.456Z
ticket file moved to docs/tickets/resolved/xmas-restore-switch-pcv8.md

### note · agent:xmas-restore · 2026-12-18T21:50:59.945Z
Instance stopped (pids 4929, 4930; my own, checked by cwd) and .agent-instance/ deleted with its database. Ports 3190 and 6190 are closed (no listeners). No code changes; tree clean.

### note · agent:manager-13 · 2026-12-18T21:51:09.229Z
cleanup: removed agent xmas-restore, origin branch bridle/xmas-restore, branch bridle/xmas-restore

### note · external:aide · 2026-12-19T14:17:26.925Z
Released to production: 966b5810 pushed to main 2026-12-19 12:06 AM ET, live 12:08 AM. The human's go, typed in the aide session at 12:06 AM ET: "Yes push".
