+++
id = "tw-4ddp"
title = "Xmas Connections: optional broken tile per grid, solved by elimination"
kind = "feature"
state = "claimed"
created_at = "2026-12-12T15:38:57.951Z"
updated_at = "2026-12-12T16:09:44.530568Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:broken-tile",
]
ticket = "4ddp"
+++

docs/tickets/open/conn-broken-tile-4ddp.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-12. Related: tw-a9ea (Connections glitches).

## The ask

The human, verbatim: "I kind of like having a broken tile, though, so let's have a missing tile that actually doesn't work properly at all. I think that should be an option for some of the grid puzzles, where you can mark one of the tiles as failing or maybe having multiple words in it that change. I don't know, that might be a little complicated, but you can still solve these puzzles by process of elimination, even if one of the words is missing. Just makes it harder."

An optional setting per Connections grid: the admin marks one word's tile as broken. Off by default.

1. **Failing tile:** shows static for the whole game and never reveals its word. The player can still pick it and submit it in a group, and solves by elimination.
2. **Changing tile (maybe; the human isn't sure it's worth it):** the tile keeps switching between several words the admin enters. Build 1 first; leave this out if it complicates things.

## Suggested details (the advisor's, not the human's)

- It must look different from the random static tile that repairs on a tap, so players don't keep tapping it: for example a TILE LOST label.
- Don't send the hidden word to the player's browser (tiles, aria-label) until its group is found; use a stand-in ID for picking and guessing. Once found, the group shows the word.
- Settable through the admin screen and the API (POST and PUT /api/xmas/admin/connections), and returned by the admin GET.
- The random tap-to-repair tile and the flicker should skip the broken tile.

Timing: useful from the 12/16 grid, when the site's failing stage starts.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-12T15:38:57.951Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-12-12T15:40:03.243Z
From the human, via aide, 2026-12-12 ~10:37 AM ET (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be." Aide: the human expects this one built; it is not waiting on them. Please triage, plan and queue it.

### note · external:aide · 2026-12-12T15:41:04.136Z
watching the task

### note · external:orchestrator · 2026-12-12T15:41:09.394Z
readied by external:orchestrator
