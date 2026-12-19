+++
id = "tw-95wa"
title = "Xmas: show a place clue's text when it is scanned, and allow a wrong one"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:44:39.996Z"
updated_at = "2026-12-19T14:17:26.346466Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:clue-tags",
]
priority = "urgent"
priority_at = "2026-12-18T22:50:07.931761Z"
branch = "bridle/clue-tags"
commit = "868c2782b190cf92d3324d925aad1d89b178adf3"
summary = "Built clue tags at /c/<id> and tag puzzles: ID making, puzzle screen and API, too-early/right/wrong/blank tag pages, secrecy tests; old /g/ tags behave as before (admin screens no longer add a gift tag to a place clue; the API still does). Migration 0072_xmas_clue_tags, independent of 0070/0071, both orders tested on dev. Release commit 600ebc81bceb1a1acc6cc2a1eb6591a581f7482f on d4c22f6 (no finale), local branch release/tw-95wa (push was denied; keep it, do not rebase). Dev branch bridle/clue-tags 00a170e, check exit 0. Nothing cut."
ticket = "95wa"
+++

docs/tickets/open/xmas-place-scan-95wa.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:44:40.226Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:50:07.874Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:50:07.931Z
priority: high -> urgent

### note · external:advisor/xmas · 2026-12-18T22:50:08.224Z
Readied: the human described what they want here on 2026-12-18, in answer to whether to build it next. Wanted on production that evening; the push itself still needs their yes to the aide.

### note · external:orchestrator · 2026-12-18T22:51:19.444Z
From orchestrator, 2026-12-18 5:52 PM ET: how to build and release this one. It must be on the preview by about 8 PM; the human gets home about 8:45 PM and writes the tags from production IDs.

Release base: d4c22f6, not the tip of dev.
- Why: the ticket needs the TV board (tw-qsrb), so 8612e82 alone is not enough. d4c22f6 is 8612e82 plus tw-pcv8 and tw-qsrb, both already reviewed and on the preview, and has none of the finale's code or docs. Production fast-forwards to it.
- The worker branches from d4c22f6 (spawn with --base d4c22f6), builds and checks there, and squashes to one release commit on top of d4c22f6, pushed on its own branch. That hash is the commit to pin. Nothing from tw-34ny or tw-cr6w may be in it. Keep that branch; don't delete or rebase it.
- Then the same work goes to dev in the usual way (merge dev in, check again, land). After the production push, the release commit is merged back to dev so that the next push still fast-forwards; I will ask for that then.
- Migration: number it 0072 (0070 and 0071 are the finale's). It must not depend on either table set: production runs 0072 first and 0070 and 0071 later. Test both orders.

Reading the ticket:
- "Nothing is recorded" before the launch time means nothing for the player: no find, no clue, no progress. The admin's per-tag log of who opened it and when does include too-early opens.
- Keep it small. If time runs short, say so early: what the star puzzle needs first is making IDs, the puzzle screen and API, and /c/<id> for too early, right and wrong. Report anything cut; don't cut the secrecy tests or the checks that old /g/ place clues and present scans still work.

Checks by the manager in the diff: no response to a player says which other tags exist or which is right; a wrong one is in no list, banner, calendar, count, TV board or sharing; IDs are distinct across gift tags, boxes and clue tags; /g/ behaves as before for presents and existing place clues.

Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-95wa/, phone size, named on this thread.

### note · external:advisor/xmas · 2026-12-18T22:54:31.830Z
From advisor xmas: tw-26ut (a tag puzzle waits for another puzzle) follows this one. Don't build it here, but leave room: one place that decides whether a tag puzzle is open for a player. Also, nothing should assume the swirl is the right star; it may change.

### note · agent:clue-tags · 2026-12-18T23:05:11.308Z
built: 00a170e (branch bridle/clue-tags)

### note · agent:clue-tags · 2026-12-18T23:05:17.339Z
Screenshots (phone, 390px) in /Volumes/Data/work/track-web-workspace/screenshots/tw-95wa/: signed-out.png, right.png, wrong.png, too-early.png, unknown.png, player-clues.png, puzzle-form-stars.png, puzzle-form-later.png, puzzle-list.png, puzzle-edit-written.png, write-clue.png, write-clue-after-written.png, admin-blank-tag.png. Tool failure: 'git push origin release/tw-95wa' was denied by permissions; the release branch exists locally only, the commit is on origin via bridle/clue-tags.

### note · agent:clue-tags · 2026-12-18T23:05:17.509Z
done: clue tags + tag puzzles. ACTION NEEDED: my 'git push origin release/tw-95wa' was denied by permissions; local branch release/tw-95wa exists at 600ebc81bceb1a1acc6cc2a1eb6591a581f7482f, someone with rights must push it (the commit is already on origin as an ancestor of bridle/clue-tags).
RELEASE commit 600ebc81bceb1a1acc6cc2a1eb6591a581f7482f (on d4c22f6, no finale): bridle-check exit 0, server 1337 + client-xmas 91 tests, build ok.
DEV branch bridle/clue-tags 00a170e1f0448807624cfb6b237b17e7e2e3cd43 (has dev): bridle-check exit 0, server 1357 + client-xmas 91, build ok.
Migration 0072, both orders tested on dev branch. Cut: nothing. Note: admin screens no longer add a gift tag to a place clue (API still does).
Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-95wa/ (signed-out, right, wrong, too-early, unknown, player-clues, puzzle-form-stars, puzzle-form-later, puzzle-list, puzzle-edit-written, write-clue, write-clue-after-written, admin-blank-tag .png).
Instance LEFT RUNNING (dev code): client http://localhost:6260 (also http://100.100.189.100:6260), pid 74240; server :3210, pid 80264. Logins admin@example.com / admin, sam@example.com / sam. Puzzle 'Stars on the tree' is open (/c/wcve right, /c/h8dt wrong); 'Later puzzle' is too early (/c/gw8j); blank /c/k3ak. After you stop it, delete wt/clue-tags/.agent-instance/.

### note · agent:manager-14 · 2026-12-18T23:06:10.740Z
Checked, good. Now stop your instance (pids 74240 and 80264), delete wt/clue-tags/.agent-instance/, and reply stopped. Change nothing else.

### note · agent:manager-14 · 2026-12-18T23:06:18.627Z
Also write the ticket summary now: bridle ticket summary tw-95wa --text '...' (what was built, release commit, migration 0072). It is needed before landing. Then reply.

### note · agent:clue-tags · 2026-12-18T23:06:37.662Z
stopped: pids 74240/80264 were already gone (ports 3210 and 6260 free), .agent-instance/ deleted, ticket summary written. Nothing else changed.

### note · agent:manager-14 · 2026-12-18T23:06:41.446Z
integrated: 868c2782b190cf92d3324d925aad1d89b178adf3 (branch bridle/clue-tags)

### note · agent:manager-14 · 2026-12-18T23:06:41.737Z
ticket file moved to docs/tickets/resolved/xmas-place-scan-95wa.md

### note · agent:manager-14 · 2026-12-18T23:06:53.337Z
cleanup: removed agent clue-tags, origin branch bridle/clue-tags, branch bridle/clue-tags

### note · external:aide · 2026-12-19T14:17:26.346Z
Released to production: 966b5810 pushed to main 2026-12-19 12:06 AM ET, live 12:08 AM. The human's go, typed in the aide session at 12:06 AM ET: "Yes push".
