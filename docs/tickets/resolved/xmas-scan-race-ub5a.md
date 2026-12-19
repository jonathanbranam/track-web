---
id: tw-ub5a
title: "Xmas Terminal game: first to scan what the clue points to"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-34ny, tw-cr6w]
related: []
resolved: 2026-12-19T00:19:09Z
---

## The ask

A game for the GIFTNET Terminal (tw-34ny, xmas-big-screen): a clue shows on the screen, and the first person to scan the thing it points to wins. The idea is the human's, and they gave the go on 2026-12-18.

### The human's words, 2026-12-18 (verbatim)

> But your idea there brings up another one, which is to be the first to scan the thing. This would probably not be a gift. It would be something in that room or in the house, and that's another game we could have or another puzzle: give a clue or a hint on the screen, and then the first person that scans the thing wins that.

The rest is the advisor's design.

## What to build

**The game's settings** (admin API, as one game in the list; usable more than once): a title, the text at the start, and one or more rounds. A round is a clue, the item (a tag, under the same rules as tw-uxsn, xmas-scan-order) and optional extra hints. One round makes it a single puzzle; several make a scavenger race.

**Playing:**

- The human starts each round from the Remote, so everyone is back and ready. The clue appears on the TV and the phones' page together.
- The first scan of the right item to reach the server wins the round and a point. The TV shows who won.
- A scan of another item in this game: that phone says "Not this one" and nothing else happens. The TV doesn't show it, so it gives nothing away.
- A right scan after the round is won: "Already found by ...".
- After the last round: the points, and the game is finished.

**The Remote:** start the next round, show the next hint, skip a round, start over, finish.

**Secrecy:** the TV and phones never get the item, its tag, a later clue, or a hint not yet shown.

**For the human when setting up:** each thing needs its own tag stuck on it. Tags put out early can be scanned early, but say only that there is nothing here right now.

## Done when

- Tests: two right scans at the same moment give one winner; a wrong item; a late right scan; nothing counts before a round starts; one round and several; the secrecy rules.
- Checked in a browser at TV and phone sizes, screenshots named on this thread. Docs and spec updated. On dev and the preview; production needs the human's go.
