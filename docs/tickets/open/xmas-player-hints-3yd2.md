---
id: tw-3yd2
title: "Xmas: hints for passwords and Connections, for flagged players (Esther)"
kind: feature
created: 2026-12-14
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-56mm, tw-zfza]
---

## The ask

### Summary (design to be decided with the human)

Hints for the daily passwords (the Wordle-style game) and the Connections grids, only for players the admin flags. This is for Esther, who is too young to solve these games herself. It is a separate mechanism from any future general "get a hint" feature for other players, which would not cover passwords or Connections.

What the human has set so far:

- **A per-player flag** ("gets hints" or similar) marks a specific player. The human sets it to Esther's player ID on production, and to Alice (or another test player) on the preview.
- **Several hints per puzzle**, each one revealed when the player taps it.
- **Connections**: hints only for the groups not matched yet, so at least 4 hints per grid, maybe more.
- **Order**: hints are shown in an order set when the puzzle is created (admin puzzle and grid editors).
- Players without the flag see no hints and no hint UI.

Open for the design (to discuss with the human):

- How the flag is set: an admin UI toggle, an admin CLI command, or both (the human: "i'll set it to her player ID").
- Passwords: how many hints, revealed one at a time or all available at once, and what a hint is (free text written by the admin, or generated, like "the first letter is ...").
- Connections: whether hints are written per group (and so hidden once that group is matched) or as one ordered list per grid.
- Whether hints used count anywhere (leaderboards, "solved" status). In EXIT: The Game, help cards count against the score.
- What the admin sees when a puzzle has no hints written yet.

Related: tw-56mm (the clue list) reserves the word "hint" for this. Background on EXIT's help cards: tw-zfza thread and the EXIT reference doc ticket.

### The human's words, 2026-12-14 (verbatim)

> file a separate ticket for this: Esther needs hints/help playing both wordle and connections; she can't solve them herself; We need a flag for identifying a specfiic player as "gets hints" or something and i'll set to to her player ID; also we'll set it for Alice or someone on the preview site; design tbd, but I think it should provide several potential hints for each of the games that she can click on for help. For connections, the hint would be for unmatched rows only, so I think at least 4 hints maybe more. Hints are shown in an order specified when the puzzle is created.

> this is a separate mechanism, just for esther who is too young to solve these games herself; we may have a more general "get a hint" mechanism for other players as well, but it wouldn't be for wordle or connections.

**Hold: design to be decided with the human.** Don't ready this ticket without their go.
