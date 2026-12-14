---
id: tw-56mm
title: "Xmas: one list of every clue received, with clues marked used"
kind: feature
created: 2026-12-14
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-zfza]
resolved: 2026-12-14T13:47:40Z
---

## The ask

### Design

One list of every clue a player has received, so they can review them. Clues the admin marks "used" move to their own section, like the discard pile of riddle cards in EXIT: The Game.

**Words (what the player sees)**

- **Clue**: anything the game gave the player toward the hunt. This means a solved password (its answer plus its unlock text), a solved Connections grid (its groups plus its unlock text), a gift-scan clue, a hidden-clue tag, a timed unlock, and a solved hunt step's text.
- **Puzzle**: anything the player solves: a daily password, a Connections grid, or a hunt step waiting for an answer.
- **Used**: a clue the family has moved past, marked by the admin. "Hint" is not used anywhere; it is kept for a future help feature.

**Player: the clue list**

- The home card "Clues and leaderboard" becomes "My clues (N)", with a NEW badge when there is a new clue. The leaderboards get their own link.
- The clue page (/hunt, or a new /clues) shows:
  1. **Puzzles to solve**: hunt steps waiting for an answer, with their answer box (moved out of today's "My clues").
  2. **My clues**: every clue received that is not used, newest first.
  3. **Used clues**: every used clue, in its own section below, newest first.
- Each clue shows:
  - a source label ("Password, Dec 13", "Connections, Dec 12", "Gift 4", "Hidden clue", "Step", "Unlocked");
  - when it was received;
  - the answer, where there is one;
  - the clue text;
  - a link back to the puzzle or day it came from.
- Used clues show everything, just like active ones: full answer and text, not collapsed or hidden. Only the section and a "Used" label set them apart.
- A solved puzzle with no unlock text is still a clue: its answer alone is listed.
- A clue granted without solving (by the admin, or shared from a family member's solve after Dec 23) shows only its unlock text, not the answer, because the puzzle may still be playable.
- The puzzle pages don't change: each still shows its own answer and UNLOCKED clue, used or not.

**Admin: marking a clue used**

- A "Mark used" / "Mark not used" toggle on each hunt clue (admin clue list), each password and each Connections grid. It is also an API route, documented in openapi.yaml.
- "Used" is family-wide: one mark applies to every player. (A per-player mark can come later if needed.)
- It can be undone at any time.
- Marking a clue used clears its NEW mark, so it never shows in the NEW banner or badge.

**The NEW mark today** (for reference): a clue a player hasn't looked at yet. It shows as a yellow border with "NEW -" on /hunt, "NEW -" in the password and Connections lists, and the red "NEW: a clue was unlocked" banner on the home page. Viewing the page clears it.

**Out of scope for now**: a fixed letter per clue (A to Z, like the riddle cards), per-player used marks, and a hint feature.

### Background

Player report on tw-zfza (verbatim, relayed by the human): "Clues don't seem to be moving to clues and leaderboards section- I got my screen shots though". Cause (advisor findings on tw-zfza): clues from puzzles show only on each puzzle's page, while /hunt lists only hunt clues.

The human, 2026-12-14 (verbatim):

> so, yeah, i think the players feedback should inform the design. He's thinking "I've played for two days and received some clues, I want to review the clues". That makes sense to me. He has a user's conception of what a "clue" is that is different than our technical definition. Generally, the user is right here; Let's talk about the right approach; Every solved puzzle is a clue - both the solution to the puzzle as well as the text. Players should have a way to review all of the clues / hints, etc that they have received. Let's design that.

> clues come from the "clue deck" and/or from the contents of the box. Contents of the box are always open, but "clue cards" have a letter A-Z and are used ONCE. That is a concept we should have here somehow. For now, it is a manual capability I can trigger from the API/UI to indicate: this "clue" whatever it is is "used" - no longer relevant, the players have moved past it for whatever reason. E.g. when everyone figures out how to scan, I'll mark these first few puzzle clues as "used"; then they should show in a different display when being viewed and in a different section of the UI "retired" or "used" clues. something like "finished" or "completed"

> 1. Yes; show everything normally
> 2. sure

> Write a ticket for this now, include clear Design at the top and post for me to review before building.

**Hold for the human's review before building** (the human's words above). Don't ready this ticket without their go.
