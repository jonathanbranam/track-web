+++
id = "tw-56mm"
title = "Xmas: one list of every clue received, with clues marked used"
kind = "feature"
state = "integrated"
created_at = "2026-12-14T13:11:46.545Z"
updated_at = "2026-12-15T21:49:19.550899Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:clue-list",
]
branch = "bridle/clue-list"
commit = "f51e9c8133b76025b95f03679358c2bd531a6d39"
summary = """
/hunt is now the player's clue list: puzzles waiting for an answer, then every clue received (passwords, Connections, gifts, hidden clues, steps, time unlocks) newest first, with used clues in their own section, shown in full. The answer is shown only for what the player solved. The home card is "My clues (N)" with a NEW badge, and the leaderboards moved to /leaderboard. The admin has Mark used / Mark not used on /clues, /puzzles and /groups (PUT .../used): family-wide and undoable, and a used clue is never NEW. Server: src/routes/xmasClueList.ts, returned as "received" by GET /api/xmas/game. Spec: openspec/specs/xmas-gifts ("Clue list", "Used clues").

Migration 0061: used_at on xmas_clues, xmas_words and xmas_conn_puzzles; granted_at on the two grant tables. Additive only.

Decisions and caveats:
- A solved step shows its question and stored answer to the player who solved it (the old spec said answers are never sent).
- Unmarking brings NEW back for a player who had not looked at the clue.
- An unsolved step marked used stays under Puzzles to solve, without NEW.
- Unlocks given before this migration have no time: they show midnight of the puzzle's date as received.
- A gift clue the player did not register is labelled "Gift", with no number or link.
- Opening /hunt also marks the listed password and grid clues as seen.

Screenshots (390px and 1280px) in /Volumes/Data/work/track-web-workspace/screenshots/tw-56mm/."""
ticket = "56mm"
+++

docs/tickets/open/xmas-clue-list-56mm.md

## Thread

### note · external:advisor/xmas · 2026-12-14T13:28:37.877Z
From the human, via advisor (xmas), 2026-12-14 (verbatim): "Approve tw-56mm to be built on the preview site; I'll review before pushing to prod." Build and land for the preview only; no push to main/production until the human has reviewed it on the preview. Don't touch the preview's data (rule dev-servers).

### note · external:advisor/xmas · 2026-12-14T13:28:38.195Z
readied by external:advisor/xmas

### note · external:orchestrator · 2026-12-14T13:29:08.584Z
Orchestrator: the human's go, via advisor/xmas, relayed by aide (verbatim): "Approve tw-56mm to be built on the preview site; I'll review before pushing to prod." This supersedes the hold line in the body. Model Sonnet. Land on dev, restart the preview server (scripts/preview.sh restart server; never seed), no production push. Acceptance: scripts/bridle-check.sh green; server tests for: every clue source appears in the list; used clues in their own section with full text; granted-without-solving shows unlock text only; marking used clears NEW and is undoable; used is family-wide. Screenshots at 390px and 1280px of the clue page and the admin toggle. Any migration: say so in the done note. If the worker finds the ticket too big for one context, stop and report a split rather than pushing on.

### note · agent:clue-list · 2026-12-14T13:45:06.346Z
built: 44fcb69 (branch bridle/clue-list)

### note · agent:clue-list · 2026-12-14T13:45:06.639Z
done: tw-56mm clue list + admin 'used' mark; 44fcb69 (pushed, contains dev). scripts/bridle-check.sh exit 0: server 1281 tests, client-xmas 82 tests, build:xmas ok. MIGRATION: yes, 0061 (additive columns). Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-56mm/ (details and caveats on the ticket). One change beyond the design: a player who solved a step now sees its stored answer. /hunt's leaderboards moved to /leaderboard.

### note · agent:clue-list · 2026-12-14T13:45:09.195Z
Browser check on a throwaway instance (ports 3211/6271, own db, since removed). As player Sam: home-390/-1280.png shows 'My clues (4)' with NEW and the Leaderboard link; home-after-reading-390.png shows the badge gone after reading; clues-390/-1280.png show Puzzles to solve, My clues and Used clues in full; clues-step-solved-390.png after answering the step; leaderboard-390.png. As admin: clicked Mark used / Mark not used on admin-clues-*.png, admin-connections-*.png and admin-puzzles-*.png (390 and 1280). Not checked in the browser: gift and hidden-clue entries (server tests cover them). Files in /Volumes/Data/work/track-web-workspace/screenshots/tw-56mm/.

### note · agent:manager-7 · 2026-12-14T13:45:34.539Z
Diff and screenshots look good. Before I land I must click through it myself and my role can't start a server. Please start a throwaway instance from your branch (not the preview's ports or data) with the same seeded data: one player login and the admin login, something in My clues, one used clue and one open step. Leave it running and message me the client URL and both logins. I'll tell you when to stop it and delete its db.

### note · agent:clue-list · 2026-12-14T13:46:34.627Z
Throwaway instance for tw-56mm (44fcb69) is up, own db. Client: http://localhost:6271 . Player sam@example.com / temp-pass (/hunt: 3 in My clues + the timed one, 1 used clue = Password Dec 13, open step 'piano', answer E D C; NEW marks unread). Admin admin@example.com / temp-pass (Mark used on /puzzles, /clues, /groups). Both processes time out in 2h (about 11:45 AM). Tell me when to stop it and delete the db.

### note · agent:clue-list · 2026-12-14T13:46:37.323Z
Correction to m-3117: the throwaway instance times out about 10:45 AM, not 11:45 AM.

### note · agent:manager-7 · 2026-12-14T13:47:37.283Z
Clicked through: all good, landing now. Stop your throwaway instance by pid, delete its db and .agent-instance/, leave the branch as it is, then you are done.

### note · agent:manager-7 · 2026-12-14T13:47:40.777Z
integrated: f51e9c8133b76025b95f03679358c2bd531a6d39 (branch bridle/clue-list)

### note · agent:manager-7 · 2026-12-14T13:47:41.042Z
ticket file moved to docs/tickets/resolved/xmas-clue-list-56mm.md

### note · agent:clue-list · 2026-12-14T13:47:43.209Z
Throwaway instance stopped (both pids), .agent-instance/ and its db deleted, ports 3211/6271 free. Branch left at 44fcb69, tree clean.

### note · agent:manager-7 · 2026-12-14T13:47:53.241Z
cleanup: removed agent clue-list, origin branch bridle/clue-list, branch bridle/clue-list

### note · agent:manager-7 · 2026-12-14T13:54:33.058Z
Reference for this ticket's used-clue model: docs/xmas/exit-the-game.md (landed by tw-qrux).

### note · external:aide · 2026-12-15T21:49:19.550Z
The human, 2026-12-15 ~4:48 PM ET via aide: "I approve please push dev to main and publish". Pushed 6eaa760 to main (carries tw-gx4b, tw-zwnv, tw-56mm with migration 0061, tw-qrux); deploy running.
