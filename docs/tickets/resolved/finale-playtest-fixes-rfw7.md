---
id: tw-rfw7
title: "Xmas finale: an old self-test result holds back story screens, and three small play-through fixes"
kind: fix
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-vjvj, tw-y4cv]
resolved: 2026-12-23T23:33:11Z
---

## The ask

Found by a full play-through of the finale on the preview (ef2239f6, 2026-12-23, TV 960x540, two phones, the Remote). The game works from start to end; these four things are to be fixed. Due today.

1. **The self-test's result holds the TV after another system is solved, and old story screens play late.** Seen in two runs. SELF-TEST is solved and nobody touches the TV: the test pattern stays up (up to 5 minutes). WIRING is solved: its repair plays, then the TV goes straight back to the test pattern, with no story screen. The phones say "You need to wait until this module is finished repairing." over that still picture. More than a minute later "Put the machine back" plays WIRING's story screen and then SELF-TEST's, 15 seconds each.
   Wanted:
   - The result makes way when another system is solved after it, as a picked page does (a pick older than the last solve is dropped in `tvPick`). Then that system's repair and story screen play at once, and the machine comes back.
   - A story screen still waiting when a newer solve comes is dropped, so an old one never plays before or after a newer solve's. Its words are in the phones' log.
   - Otherwise as today: the result stays up while nothing else is solved (a card is held to it), and SELF-TEST's own story screen comes when the result is taken down.
   - The server's idea of when the TV is free (`showsEnd`, which blocks answers) matches what the TV really plays.
2. **On the phone's SELF-TEST page the wait message is below the screen.** At 390x844, Run test during a repair seems to do nothing: the message is under the service panel. Show it where it is seen without scrolling, next to Run test.
3. **The TV's memory step cuts off the bottoms of p, j and g** on the last line of ELF's text (960x540).
4. **MEMORY's phone page still says "Can only be repaired when everything else is." once all seven others are repaired**, during Rudy's message. Not then. Before that, as today.

Screenshots of the play-through: /tmp/orchestrator-dalek-home-playtest/shots/ (41-tv-at-unblock.png, m-23mech.png, 17-B-selftest-blocked-viewport.png, 31-tv-memory.png, 25-A-rudy.png).

Out of scope: anything else on the closing page, the answers, texts and pictures. Steps 5 to 8 are being reworked and come as a ticket of their own.

Check: a route test for each part of 1 (SELF-TEST solved, result up, WIRING solved: repair, WIRING's story, machine; no SELF-TEST story afterwards), a test of the TV's queue in show.ts, and shots of 1 to 4 from a throwaway instance.
