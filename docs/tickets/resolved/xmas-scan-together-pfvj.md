---
id: tw-pfvj
title: "Xmas Terminal game: everyone scans one item in time"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-34ny, tw-cr6w]
related: []
resolved: 2026-12-19T00:11:13Z
---

## The ask

A game for the GIFTNET Terminal (tw-34ny, xmas-big-screen): everyone scans the same item before the time runs out. Approved by the human, 2026-12-18. It needs tw-34ny's list of games, Remote and phones' page first.

### The human's words, 2026-12-18 (verbatim)

> "Scan together" is good, so we're scanning one item. Again, I'm going to start saying "item" instead of "gift" because we could be scanning different things. We're scanning one item. Everybody has to get it to scan within the time limit.

> I assumed scan together is where we've already figured out what to scan, and then there's a timer that starts, and we all have to scan it at the same time. Either way, it makes sense. The first scan triggers the timer. I think that's a good way to build it.

Earlier: "a minute may be too short, scanning can be fiddly".

The rest is the advisor's design.

## What to build

**The game's settings** (admin API, as one game in the list; usable more than once): a title, the text at the start, the item (a tag, as in tw-uxsn, xmas-scan-order), the time limit (3 minutes unless set) and who must take part (the whole family unless set, not the admin).

**Playing:**

- The first scan starts the clock. The start text may tell them the item or leave them to work it out; the human writes it.
- Each player's name lights up when they scan. Scanning again does nothing.
- Everyone lit before the time ends: finished.
- Time runs out: the names go dark and Rudy gloats. The next scan starts a new try.

**The TV:** every player's name as a light, and a large countdown. **The phones' page:** the same, with "You're in" once that player has scanned.

**The Remote:** change the time limit while it runs, excuse someone (a dead phone), mark someone as done, start over, finish.

**Secrecy:** nothing tells the TV or phones which item it is.

Items and tags follow the same rules as in the scan-in-order ticket.

## Done when

- Tests: everyone in time finishes it; time out resets it; the clock is the server's; excusing the last missing player finishes it; used twice in one list; the secrecy rule.
- Checked in a browser at TV and phone sizes, screenshots named on this thread. Docs and spec updated. On dev and the preview; production needs the human's go.
