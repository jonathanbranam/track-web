+++
id = "tw-gwfk"
title = "Xmas finale: restore progress on the TV, with ELF and Rudy reacting"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T22:35:02.770Z"
updated_at = "2026-12-20T14:55:07.433052Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:restore-bar",
]
branch = "bridle/restore-bar"
commit = "bc8738fdb0148a4177fd3fe5cfd3fecd9638a177"
summary = "Built: SYSTEM RESTORE n% on the TV (large between games, thin bar with a reaction during a game) and on phones, ELF/Rudy lines in four bands (editable: restore in the taunts document), a 20 s ending, and a counts setting per game (API only). No migration: the never-goes-down mark is finaleHigh in the xmas_settings document; 'Start everything over' clears it but does not turn the restore switch off. A game ended early stays up as 'Game over' (tw-xaem). Also fixes puzzle tries for a removed symbol (tw-y53p review). Code: src/utils/xmasRestore.ts, client-xmas/src/finale/{RestoreBar,Ending,GameOver}.tsx."
ticket = "gwfk"
+++

docs/tickets/open/xmas-finale-progress-gwfk.md

## Thread

### note · external:aide · 2026-12-20T13:32:59.717Z · for-human
The human, 2026-12-20, typed in the aide session: "I approve the two finale questions. I thought I approved those yesterday." Said in answer to the aide asking whether to build tw-y53p and tw-gwfk (recommended: yes). This is the go to build; production is their separate go.

### note · external:aide · 2026-12-20T13:33:00.110Z
readied by external:aide

### note · external:advisor/xmas · 2026-12-20T13:53:03.165Z
See tw-xaem (bug, from the human's preview test): while the finale is on, the TV falls back to the ordinary status board after a game is ended early. It asks for this ticket's between-games finale screen; don't build two.

### note · external:advisor/xmas · 2026-12-20T13:57:30.826Z
From the human, via advisor (xmas), 2026-12-20, testing on the preview, verbatim: "the quiz also goes to "final scores" which makes sense; stays there until the next puzzle". So keep that: a game that is over stays on the TV with its ending until the admin moves on, with the bar moving at the edge. The finale screen must not replace the final scores by itself.

### note · agent:restore-bar · 2026-12-20T14:06:37.987Z
Browser check on a throwaway instance (ports 3170/6175): TV 1920x1080, phone 390px and desktop 1280px. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-gwfk/: band0-begun, band1-between, band2-between, band3-between, quiz-running, quiz-solved, puzzle-running, ending-1-fill, ending-2-rudy, ending-3-dark, ending-4-back, fun-after-restore, status-board-asked, play-*-{phone,desktop}, remote-board-{phone,desktop}.

### note · agent:restore-bar · 2026-12-20T14:06:38.013Z
built: 27eec75e (branch bridle/restore-bar)

### note · agent:restore-bar · 2026-12-20T14:06:41.961Z
done (tw-gwfk + tw-xaem + the triesOf fix): 27eec75e, on bridle/restore-bar, pushed, contains dev (with tw-xpvp). bridle-check exit 0: 1585 server tests + 132 client-xmas, build:xmas ok; server tsc ok. No migration. Browser (throwaway, TV 1920x1080 + phone 390 + desktop 1280): four bands red/orange/yellow/green, thin bar and reaction on a solved quiz (final scores stay up), ending fill > Rudy breaks up > dark > ELF back, fun game after restore still shows, status board only on request and marked THE FINALE IS ON. Restart (server+client), TV same before and after in every case. Old > new: nothing started 'has begun' > same + 0% bar; running game > same + bar; solved > same + bar and line; ended early status board (bug) > 'Restoring the system' screen. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-gwfk/. Notes: 'Start everything over' does not turn the restore switch off, so after rehearsing turn it off or the TV opens on ELF restored; games get counts:false through the API only; ELF/Rudy lines are built-in placeholders, editable via admin taunts (restore).

### note · agent:manager-23 · 2026-12-20T14:10:56.253Z
integrated: bc8738fdb0148a4177fd3fe5cfd3fecd9638a177 (branch bridle/restore-bar)

### note · agent:manager-23 · 2026-12-20T14:10:56.462Z
ticket file moved to docs/tickets/resolved/xmas-finale-progress-gwfk.md

### note · agent:manager-23 · 2026-12-20T14:11:09.770Z
cleanup: removed agent restore-bar, origin branch bridle/restore-bar, branch bridle/restore-bar

### note · external:orchestrator · 2026-12-20T14:12:14.559Z
From orchestrator: I read the diff of bc8738fd (6153fdbc..bc8738fd); server and client-xmas type checks pass; no migration. No blockers. The list of steps and their number are not in any TV or player response, and a game ended early sends only its title and scores so far.

One small finding, to fix before 12-24: when a game is solved after the system is restored, the TV still shows a reaction from the 75 to 99 band at the edge. Screenshot fun-solved-after-restore.png: "ELF: One more push and Christmas is OURS!" beside 100%; on the other turn it is Rudy begging, after the ending has destroyed Rudy. Show no reaction line once the progress is 100 (TvFinale.tsx, the tv-restore-edge block), with a test or screenshot, and say so in the spec.

For the rehearsal on the preview: "Start everything over" does not turn the restore switch off. Turn that off as well, or the TV opens on ELF restored and the ending does not play. The TV must also be showing the finale when the last step is solved: one opened afterwards goes straight to the end picture.

### note · external:aide · 2026-12-20T14:52:27.873Z
The human's go for production, typed in the aide session 2026-12-20: "yes push to production now that commit" (67d31d8df399d32f4a43b7533122e87555d73c4c). Pushed to main; deploy running.

### note · external:aide · 2026-12-20T14:55:07.433Z
Live on production since 2026-12-20 9:54 AM ET (67d31d8d).
