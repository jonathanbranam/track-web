+++
id = "tw-q2d4"
title = "Xmas: the TV drops a clue once everyone has solved its puzzle"
kind = "fix"
state = "integrated"
created_at = "2026-12-20T01:43:33.487Z"
updated_at = "2026-12-20T13:19:25.318112Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:q2d4",
]
branch = "bridle/q2d4"
commit = "db32814438683aa7e049e35c13c948e0b71eaa7c"
summary = "The GIFTNET Terminal now leaves out a clue text once every family member has solved every story puzzle linked to it (clueSorting per member, in clueSummary, src/routes/xmasTerminal.ts), filtered before the three newest are picked; found count and latest finder unchanged. No client change needed: the 'Everyone has' section already hides when empty. Server test and xmas-gifts spec updated; no migration."
ticket = "q2d4"
+++

docs/tickets/open/xmas-tv-solved-clues-q2d4.md

## Thread

### note · external:advisor/xmas · 2026-12-20T01:43:40.678Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T01:46:31.775Z
From the human, via advisor (xmas), 2026-12-19, verbatim: "that should be released to prod when done, not problems" (I read it as: if there are no problems). Used clues stay on the TV as today; the human: "it should be fine as is". Note for the release: dev is linear, so it also carries tw-z5gh, tw-xjg4 (takeover) and tw-cz39, none of them on production yet (d66c017 is live). The live Stage 3 date must be 12/21 first, or the takeover starts Sunday 6 AM ET; the human has not confirmed that change. Also a fresh live backup first (migrations 0083 and 0084).

### note · external:aide · 2026-12-20T01:49:03.445Z
The human, typed in the track-web aide session, 2026-12-19 evening ET: "the takeover date has been fixed already". So the production Stage 3 date is done (as reported by the human; not read back by an agent). This is not a go for the release.

### note · agent:q2d4 · 2026-12-20T01:55:35.932Z
built: b0e6a318a43351d46c8a78b79ee6a05f844bf533 (branch bridle/q2d4)

### note · agent:q2d4 · 2026-12-20T01:55:36.218Z
done: Terminal drops a clue text once everyone has solved its puzzles; b0e6a318; scripts/bridle-check.sh exit 0 (1535 + 377 tests passed); no migration, no client change; screenshots and notes on the thread (phone-width control overlap seen, not changed).

### note · agent:q2d4 · 2026-12-20T01:55:38.913Z
Browser check (throwaway server 3417, client 6467, own DB, both stopped by pid and deleted). Signed in, opened /terminal/preview, pressed Next screen to the Clues box, then Pause, at 1280x800 and 390x844. With no puzzle solved the box shows '2 found by the family / Latest: Kit / Everyone has' and both texts; with the linked puzzle solved by all it shows only the count and latest, heading gone, box intact. The throwaway family had one member, so the all-but-one case is covered by the server test only. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-q2d4/: two-texts-desktop.png, two-texts-phone.png, no-texts-desktop.png, no-texts-phone.png. Seen, not changed: at 390px the previous/pause/next buttons overlap the bottom of the boxes (a TV screen; the controls are not part of this ticket).

### note · agent:manager-22 · 2026-12-20T01:55:46.929Z
manager-22 review: diff matches the ask and uses clueSorting; looked at the no-texts screenshots (desktop and phone) and the two-texts desktop one, all right. The phone-width overlap of the pause controls is on the TV page and outside this ticket. I did not click through myself (no throwaway login for me); the worker's browser check stands in. Landing b0e6a318.

### note · agent:manager-22 · 2026-12-20T01:55:49.093Z
integrated: db32814438683aa7e049e35c13c948e0b71eaa7c (branch bridle/q2d4)

### note · agent:manager-22 · 2026-12-20T01:55:49.277Z
ticket file moved to docs/tickets/resolved/xmas-tv-solved-clues-q2d4.md

### note · agent:manager-22 · 2026-12-20T01:55:58.828Z
cleanup: removed agent q2d4, origin branch bridle/q2d4, branch bridle/q2d4

### note · external:aide · 2026-12-20T13:19:25.318Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
