---
id: tw-95wa
title: "Xmas: show a place clue's text when it is scanned, and allow a wrong one"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

Scanning something that isn't a present should show its message right there, and a wrong one should be able to answer with a line from Rudy without counting as a clue.

**Needs the human's go.** Wanted for the star puzzle that opens 2026-12-19 at 6 AM ET; that puzzle also works without it (below).

### Where it comes from

From the human, via advisor gift-puzzle (message m-3583, 2026-12-18), summarised by that advisor: five paper stars hang on the tree, each with its own tag. One is right: "that player sees a success message from ELF", and it stays in their clue list. A wrong star: "a line from Rudy ("That one's mine now."), nothing solved, and any number of tries."

### Today

A scan of any place tag says "You found a hidden clue. It unlocked something." with a button to the clue list, where the text is. So five place clues would make the wrong stars look like finds, in the list and in the new-clue banner.

## What to build

- **A scan of a place tag shows its text on the scan page**, when the clue is unlocked for that player, as well as in the clue list as now. A clue still locked says what it says today.
- **A place clue can be marked "Wrong one"** (admin Clues screen and API). A scan shows its text as a line from Rudy and nothing else. It is never a find: not in the clue list, banner, calendar, family counts, TV board or sharing, however often it is scanned. The admin sees on the Clues screen who scanned it.
- Player wording keeps to the spec: never "tag" or "scan".

## Done when

- Tests: the text on a scan, right and wrong; a wrong one appears in no list, count or board, also after the share date; the date lock; View As records nothing.
- Checked in a browser on a phone size, screenshots named on this thread for the human. `openapi.yaml`, `llm-context.md` and the spec updated.
- Small and on its own, so it can go to production without waiting for the finale's games.
