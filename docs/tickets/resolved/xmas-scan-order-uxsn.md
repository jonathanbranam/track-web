---
id: tw-uxsn
title: "Xmas Terminal game: scan the items in the right order"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-34ny, tw-cr6w]
related: []
resolved: 2026-12-18T23:54:10Z
---

## The ask

A game for the GIFTNET Terminal (tw-34ny, xmas-big-screen): the family scans a set of items in the right order. Approved by the human, 2026-12-18. It needs tw-34ny's list of games, Remote and phones' page first.

### The human's words, 2026-12-18 (verbatim)

> "Scan in order," I think, is good. We can go ahead and approve that one, and I think this is a family game, so scans from anyone count. The thing we're scanning is TBD. We'll use the same solution for scanning things, but they may or may not be presents. They could easily be other things.

> Actually, let me clarify: we could use each of these things multiple times. It's more fun to only use it once, but let's build the solution such that we could use each of these games more than once. We could have: "Scan these five presents in the right order." Then we could play some other games, and we come back and say, "Scan these five ornaments in the right order." That's an acceptable thing.

> Let's make sure there's a page, a site page on the site, that can do scanning in order, and that the API lets me build the games. The order of the games as well is something that should be controlled through the API.

The rest is the advisor's design.

## What to build

**The game's settings** (admin API, as one game in the list): a title, the text shown at the start, and the items in their right order. Any number of items from 2 up. Each item is a tag (its public ID) and a label only the admin sees. Any number of these games can exist, each with its own items, and the same tag may be in more than one.

**Items are tags, not gifts.** A tag on a present, on a place clue, or on nothing else (an ornament) all work. Refuse an unknown or retired tag when the game is saved. A blank tag used by a game must not be offered as free for writing or for a new gift, or be removed by "delete all blank tags".

**Playing:**

- While this game is running, opening one of its tags (`/g/<publicId>`, the normal scan page) counts as a scan in the game, from any signed-in player. The server decides.
- The next right item: one more light turns green.
- A wrong item (in this game, out of order): every light goes dark and they start again from the first. Rudy laughs on the TV.
- The item that was just accepted, scanned again: nothing happens. Two people scanning it together, or a phone reloading, must not reset the row.
- A tag that isn't in this game: behaves as it does today and doesn't touch the game.
- A scan of a present still counts as a normal registration of it too.
- All lights green: the game is finished, and ELF says so.
- When this game isn't running, its tags behave as they do today. A tag used only by a game says there is nothing here right now.

**The TV:** the title, a row of lights (one per item), who scanned last and whether it was right, and the number of tries. **The phones' page:** the same row of lights and last result, with what to do. After a scan, the phone shows right or wrong at once with a way back to that page.

**The Remote:** the human can mark the next item as done, start the game over, or finish it.

## Secrecy

The TV and phones get the number of items, the number right and the last result. Never the order, the labels, the tag IDs, or which item is next. Nothing says whose a present is or what it is.

## Done when

- Tests: right order by different players finishes it; a wrong item resets it; a repeat of the last item does nothing; two scans at the same moment; tags on a gift, a place clue and nothing; two games of this kind in one list, the second unaffected by the first; nothing counted while not running; the secrecy rules on the responses.
- Checked in a browser on the TV and phone sizes, with screenshots named on this thread for the human.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated. On dev and the preview; production needs the human's go.
