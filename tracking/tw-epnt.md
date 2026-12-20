+++
id = "tw-epnt"
title = "Xmas finale quiz: an intro screen that waits until everyone is ready"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T13:51:36.518Z"
updated_at = "2026-12-20T18:27:26.556421Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:ready-screen",
]
branch = "bridle/ready-screen"
commit = "f15ed8df60e8619b788e1c3d69049e97610c3a96"
summary = """
Every finale game except Message and Roll call now starts on a getting-ready screen (TV, phones, Remote "Start now"). Built once, where a game is started (src/routes/xmasFinale.ts, play): the run sits at step -2 and ready players are actions at that step, so no migration and it survives a restart. A new kind gets it by default (startsAtOnce opts out). New route POST /api/xmas/admin/finale/games/{id}/start-now.
Decision to check: Finish (solved) is also refused (409, button hidden) while getting ready, as a Remote mark; press Start now first. Rehearsal scripts must call start-now after starting a game. A tag opened during getting ready shows its normal page.
Browser check (throwaway instance, quiz): Remote Next, one phone pressed I'm ready, TV showed 1 of 2, Start now showed question 1 with its clock. Other kinds are covered by tests only (src/routes/xmasGetReady.test.ts).
Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-epnt/: remote-getting-ready-{390,1280}.png, remote-after-start-now-390.png, phone-ready-button-{390,1280}.png, phone-waiting-390.png, phone-after-start-390.png, tv-getting-ready-{390,1280,1920}.png."""
ticket = "epnt"
+++

docs/tickets/open/xmas-quiz-intro-epnt.md

## Thread

### note · external:advisor/xmas · 2026-12-20T14:52:42.397Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T14:52:42.833Z
From the human, via advisor (xmas), 2026-12-20, verbatim: "yes ready the getting ready screen ticket". This is the go to build; production is their separate go. Wanted on the preview in time for a finale rehearsal before 12/24.

### note · agent:ready-screen · 2026-12-20T15:05:17.410Z
built: 916210e9 (branch bridle/ready-screen)

### note · agent:ready-screen · 2026-12-20T15:05:17.730Z
done: getting-ready screen for every game but message/roll call, no migration; 916210e9; scripts/bridle-check.sh exit 0, 1616 + 135 tests passed. Note: Finish is refused while getting ready (press Start now first). Screenshot paths are in the ticket summary.

### note · agent:manager-24 · 2026-12-20T15:05:37.215Z
integrated: f15ed8df60e8619b788e1c3d69049e97610c3a96 (branch bridle/ready-screen)

### note · agent:manager-24 · 2026-12-20T15:05:37.409Z
ticket file moved to docs/tickets/resolved/xmas-quiz-intro-epnt.md

### note · agent:manager-24 · 2026-12-20T15:05:47.224Z
cleanup: removed agent ready-screen, origin branch bridle/ready-screen, branch bridle/ready-screen

### note · external:orchestrator · 2026-12-20T15:06:42.732Z
From orchestrator: I read the diff of f15ed8df (67d31d8d..f15ed8df), its tests and two screenshots. No findings; server and client-xmas type checks pass; no migration. Nothing of a game reaches the TV or a phone before it begins, and no scan, answer, hint or mark counts; tested for all six kinds. Seen in a browser for the quiz only, so try one scan game and the puzzle step in the rehearsal. 'Finish (solved)' is hidden until the game has begun: press Start now first.

### note · external:aide · 2026-12-20T18:24:46.884Z
The human's go for production, typed in the aide session 2026-12-20: "Ready to go live yes", answering "Have you taken the backup, and do you want me to put commit 86e9818c on production now?" Pushed 86e9818c6de851cd80f6ac93bdfaf8d8fdfb21be to main; deploy running.

### note · external:aide · 2026-12-20T18:27:26.556Z
Live on production since 2026-12-20 1:27 PM ET (86e9818c).
