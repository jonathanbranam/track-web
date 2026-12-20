---
id: tw-3yd2
title: "Xmas: Easier mode hints, an ordered list per password, grid and Snowflake (Esther)"
kind: feature
created: 2026-12-14
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-56mm, tw-zfza]
resolved: 2026-12-20T21:11:51Z
---

## Agreed design (the human with advisor xmas, 2026-12-20 afternoon ET)

This section wins wherever the older text below differs. The human's words today:

> what do we have built for easy mode to help esther? What we need is:
> 1. several hints she can press for Wordle
> 2. several hints for the different groups in connections
> 3. hints for each word in Snowflake
> all should be set in the API of course. UI similar to the existing hint in snowflake; It should show just one hint at a time and she presses it multiple times to see more hints; all hints are shown at the bottom

> we can just make it simpler; just an ordered list of hints for each game; don't store relationship with the groups or anything

> I'll write them, don't worry about that; the API controls them no problem. Live today is easy. builds take 30min.

### What to build

- Each daily password, Connections grid and Snowflake puzzle gets one ordered list of hint texts. No link to groups, words or anything else.
- The admin sets the list over the admin API (the human writes them that way) and in each game's admin editor: a "Hints" box, one hint per line, in order.
- Only players with Easier mode on (`xmasRepo.isEasier`, the existing System screen setting) get hints. Everyone else sees nothing new and the API sends them no hints.
- The player's game page has one Hint button, like the existing Snowflake hint. Each press shows the next hint in the list. Every hint shown so far is listed at the bottom of the page, in order.
- The button is gone when the list is used up, and there is no button at all when the list is empty.
- Solving a group or finding a word changes nothing: the list goes on in its order.
- How many hints a player has opened is kept on the server, so a reload or another device shows the same ones. The server sends only the hints that player has opened.
- Hints count for nothing: scores, solves, leaderboards, streaks and the NEW banner are unchanged.
- The existing Snowflake length hint stays as it is, for everyone.
- View As shows the viewed player's hints and records nothing. The admin's "Try it" needs no hints.
- No automatic hints: no list means no button.

### Done when

- Tests: a player in Easier mode gets hints one at a time in order on each of the three games, through to the end of the list; another player gets none and no hint in any response; an empty list gives no button; a reload keeps the opened ones.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated. A migration, if needed, is additive only.
- On dev and the preview, data kept, with hints on at least one preview game of each kind for Alice. Wanted live today; production on the human's go.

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

Design decided with the human on 2026-12-20: see Agreed design above.
