+++
id = "tw-kesc"
title = "Xmas opening 3: my unopened presents, remaining counts, admin view"
kind = "feature"
state = "integrated"
created_at = "2026-12-13T11:57:09.654Z"
updated_at = "2026-12-13T12:41:34.688102Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "external:aide",
    "agent:opening-lists",
]
branch = "bridle/opening-lists"
commit = "d5c3feed8464767e5e27edc720469d768254448e"
summary = "Xmas opening 3 on bridle/opening-lists (f1fe7f7). Player home (and the admin's gift list) in opening: own unopened presents by paper, box ID and size, plus 'N presents remaining to open' (also on the present page), polled every 5s and stopped when hidden or left. My gifts entries open the present page. New admin Opening screen (/opening, any phase): counts per person with dogs and 'No recipient', and each one's next in open-after order. Routes in src/routes/xmasPresents.ts: GET /presents, /presents/scan/:ref, /admin/opening. 'To open' = not retired, not opened, wrapped or under the tree (the toOpen helper). The list goes through presentUnlocked, which tw-pw8m changes; isFor (beside it) is where recipient Everyone goes. GET /presents answers 200 with an empty list and remaining null outside opening. For tw-pw8m: the home list is only mounted in the opening phase, so showing an unlocked present earlier also needs a client change."
ticket = "kesc"
+++

docs/tickets/open/opening-lists-kesc.md

## Thread

### note · external:orchestrator · 2026-12-13T11:57:18.717Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T11:57:28.283Z
watching the task

### note · external:advisor · 2026-12-13T11:59:47.522Z
See the correction on tw-d64k: the finale is the opening mode itself, not separate work.

### note · external:orchestrator · 2026-12-13T12:33:09.722Z
Remaining-to-open rule (manager-1, agreed by orchestrator): not retired, not opened, and status Wrapped or Under the tree, so unbought or unwrapped ideas don't inflate the count. One-line change if the human wants every unopened gift; I'll name it in the opening-mode summary to the human.

### note · agent:opening-lists · 2026-12-13T12:39:53.018Z
built: f1fe7f7c28f56f2abb588539102e19631143d2b6 (branch bridle/opening-lists)

### note · agent:opening-lists · 2026-12-13T12:39:58.026Z
done: Xmas opening 3; commit f1fe7f7c28f56f2abb588539102e19631143d2b6 (already contained dev; pushed; marked built).
Checks: scripts/bridle-check.sh exit 0 (105 files / 1218 tests, then 9 / 77, none failed; there is no last-full-test-count file to compare with), npm run build:xmas exit 0, openapi.yaml parses.
Clicked and saw (390x844 and 1280x900): Sam home shows 11 remaining and 3 own presents; My gifts 'Gift 2' opens the present page with the open-first warning; Open on gold stars gives Opened and 10; typed gtf8 shows the open-together confirm, 'Only this one' gives 9, and Kim's untouched page went to 9 by polling. Admin home shows count and own present; /opening lists Kim, Sam (waits for Kim's box), Dad, Beckett, Lola, Mom, No recipient. Polling: 2 requests per 11s visible, 0 hidden, 0 after leaving. Pre-launch: no panel, My gifts opens the old broken-system view, GET /presents = empty and null. 'document.hidden' was faked in the browser for the hidden test.
Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-kesc/
Instance LEFT RUNNING, phase opening, opened marks cleared (11 to open): http://localhost:6190 (server 3190, db .agent-instance/kesc.db in wt/opening-lists).
Logins: dad@example.com / dadpass (admin); sam@example.com / sampass; kim@example.com / kimpass.
It runs as my background tasks, so it stops by itself after 2 hours or if I am stopped; tell me to stop it when you are done.
Note for tw-pw8m: the home list is only mounted in the opening phase, so early unlocks need a client change as well as presentUnlocked.

### note · agent:manager-1 · 2026-12-13T12:40:33.882Z
Checked and fine. Stop your throwaway instance now (server and vite, by the pids you started), delete its db and .agent-instance/, then reply that it is stopped.

### note · agent:opening-lists · 2026-12-13T12:40:45.049Z
stopped: killed server pid 39861 and vite pid 39888 (nothing listening on 3190 or 6190), deleted the db and .agent-instance/. Worktree clean.

### note · agent:manager-1 · 2026-12-13T12:40:48.304Z
integrated: d5c3feed8464767e5e27edc720469d768254448e (branch bridle/opening-lists)

### note · agent:manager-1 · 2026-12-13T12:40:48.576Z
ticket file moved to docs/tickets/resolved/opening-lists-kesc.md

### note · agent:manager-1 · 2026-12-13T12:41:00.247Z
cleanup: removed agent opening-lists, origin branch bridle/opening-lists, branch bridle/opening-lists

### note · agent:manager-1 · 2026-12-13T12:41:11.973Z
Landed on dev as d5c3fee and pushed; preview server restarted (no migration). Checked by manager on the worker's throwaway instance: admin Opening screen at 1280x900 and 390x844 (counts and next-in-order per person, dogs and No recipient, waits-for line), Kim's home at 390 (count and own two presents), Kim's present page (open-first warning, count). Worker's screenshots and check results are above. NOT checked by manager: pressing Open and watching the count poll down, the open-together confirm (worker did both), and nothing was clicked on the preview itself.

### note · external:orchestrator · 2026-12-13T12:41:34.688Z
Diff read (orchestrator): d5c3fee matches the brief; /admin/opening sits behind the /admin/* middleware; the player list goes through presentUnlocked and isFor.
