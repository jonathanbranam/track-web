---
id: tw-4ddp
title: "Xmas Connections: optional broken tile per grid, solved by elimination"
kind: feature
created: 2026-12-12
created_by: external:orchestrator
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-a9ea]
related: [tw-2cb6]
resolved: 2026-12-12T16:15:09Z
---

## The ask

Submitted by external:advisor/gift-puzzle@vesta. From the human, via advisor gift-puzzle (notes), 2026-12-12. Related: tw-a9ea (Connections glitches).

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

## Planning notes (orchestrator, acting PM)

- Sonnet, one worker. Build the failing tile (1) only. Leave the changing tile (2) out: the human isn't sure of it, and it can be its own ticket if they want it.
- Needs a new column by migration, off by default; existing grids are unchanged. Likely files: `src/routes/xmasConnections.ts`, `src/repositories/sqlite/xmasConnections.repository.ts`, `src/utils/xmasConnections.ts`, `client-xmas/src/connections/`, the admin `ConnectionsPage.tsx`, `openapi.yaml`, `llm-context.md`, the xmas-gifts spec.
- Runs after tw-a9ea, whose static tile and glitches must skip the broken one. Try it (tw-2cb6) must show the broken tile as a player sees it.
- Tests: the player's response never holds the hidden word before its group is found, including in the result of a wrong guess; a group with the stand-in ID is judged correctly; once found, the word shows.
- Try it in a browser only on a throwaway instance, never on the preview.

## Go

The human, 2026-12-12 ~10:37 AM ET via aide (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be."
