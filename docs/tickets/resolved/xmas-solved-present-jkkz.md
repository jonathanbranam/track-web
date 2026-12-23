---
id: tw-jkkz
title: "Xmas: solving a puzzle shows its present at once, with an \"I've opened it\" button"
kind: fix
created: 2026-12-23
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T18:20:53Z
---

## The ask

The human, 2026-12-23 about 12:35 PM ET, via advisor xmas, verbatim:

> There seem to be a few issues with puzzles 5 and 6 that I need you to check on.
>
> For puzzle 5, it doesn't seem to be showing the details about the present that they're supposed to find. Let's just make it show everything now. We don't need to make people register. The game's almost over, so for everybody who solved puzzle 5, show the box ID, paper type, and size.
>
> For puzzles 5 and 6, these are our last two puzzles. When the people solve it, they should get a congratulations screen, or it should open immediately to tell them they've solved it and that they get to open a present. I think for both 5 and 6, everyone should get a present, and people are missing it or not finding their present because it's not there.
>
> When they're on the screen that's showing them the present they should open, there should just be a button on there that says, "I've opened it." It needs to say the right thing. One of our other buttons is a little confusing about how it's worded, but the button should indicate the present is opened. "I've completed this task," "opened," "mark opened," "found," or "opened" should be the text on the button.

"Puzzle" here is a story puzzle ("mystery" in the code), rule xmas-words. Puzzle 5 is solved by putting the pictures in order (`/order/<id>`), puzzle 6 by a typed answer on `/hunt`. Wanted today: puzzle 6 opened at 6 AM and the family is playing now.

### Today, and why they miss it

- A puzzle's present is a gift whose present clue (`kind: 'gift'`) opens after that puzzle. `clueState` in `src/utils/xmasGame.ts` shows that clue only to a player who has also registered (scanned) that box. Someone who solved the puzzle but never registered the box gets nothing about it. This is the cause for puzzle 5.
- The present page (`/present/<box ID>`: box ID, paper, size, a button) works outside present opening only for gifts the admin unlocked by hand (`presentUnlocked` in `src/routes/xmasPresents.ts`). Solving a puzzle does not unlock anything there.
- After solving puzzle 5, `/order/<id>` says "Solved!" with ELF's line and "See my clues", with no present on it.
- After solving puzzle 6 on `/hunt`, the question just leaves "Needs your answer". There is no solved screen (`Step` in `client-xmas/src/game/GamePage.tsx`).
- The present page's button says "Open", which reads as "show me", not "I have opened the box".

### Wanted

1. **Solving the puzzle unlocks the player's present, no registering.** A gift whose present clue opens after a story puzzle is unlocked for a player when the gift is for them (or for Everyone) and they have solved that puzzle. Put it in `presentUnlocked`, computed from the solves, so it holds at once for everybody who has already solved puzzle 5. A clue that waits for everyone (`opensAfter.everyone`) still waits for everyone. It counts as a present to open whatever its status, as an admin-unlocked one does. The existing banner ("You have an unlocked present. Tap to see."), the home page list and the present page then work for it, until it is marked opened.
2. **A congratulations screen, at once, on solving.** A right order or a right typed answer that solves a story puzzle takes the player straight to that puzzle's page (`/solved/<id>`), headed with congratulations that they solved it. When there is a present for them, it says they get to open a present and shows it right there: box ID (large), wrapping paper, size, and the button of item 3. ELF's line stays on it. With no present for them, it is congratulations and ELF's line only, with no mention of a present. Someone who solved earlier sees the same present there when they come back.
3. **The button says "I've opened it".** On the solved page and on the present page, in place of "Open". Once pressed: "Opened". The confirm after a warning is worded the same way: "We've opened all N", "Only this one", "I've opened it anyway".

The rule is for any story puzzle, not 5 and 6 by number. Presents of puzzles 1 to 4 that are already marked opened do not come back.

Players still learn nothing about a present before they have solved its puzzle: same 404 as today, and nobody sees another person's present.

### Not in this ticket

ELF's texts on production ("If you've already registered it, look in your clues... If not, keep registering gifts until you find it") are content, edited in the admin, not code. Advisor xmas is raising that with the human and advisor gift-puzzle.

### Done when

- Server tests: solved and never registered (sees box ID, paper, size); solved before this change; not solved (404); another player's present (404); an Everyone present that waits for everyone; opened (gone from the banner and list).
- Clicked through on a throwaway instance at phone size: puzzle 5 by order and puzzle 6 by typed answer, each with a present never registered, from solving to "Opened"; and a player with no present.
- `openspec/specs/xmas-gifts/spec.md` updated ("Present opening", "Unlocked early", "Story puzzles").
- On dev and the preview. Production on the human's go.
