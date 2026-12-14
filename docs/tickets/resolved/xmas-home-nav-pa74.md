---
id: tw-pa74
title: "Xmas: a way home from every screen; Xmas title links home"
kind: fix
created: 2026-12-14
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-14T02:36:41Z
---

## The ask

Every Christmas-site screen needs a way back to the xmas home page (`/`), and the "Xmas" title at
the top left must be a link to it.

The human, 2026-12-13 (verbatim):

> I don't see a navigation back to xmas "home" from the puzzles. That should always exist; also Xmas in the upper left should be clickable and go to xmas home.

## Notes from advisor

- The title is a plain `<span>` in `Page` (`client-xmas/src/App.tsx`, the header): make it a
  `Link` to `/`. `Page` wraps every signed-in screen (player, gated games, admin), so this alone
  gives every screen a way home.
- The puzzle pages today link only to their own lists: `WordGamePage.tsx` ("All passwords",
  "All days"), `ConnGamePage.tsx` ("All grids"). Keep those; also add a visible "Home" (or
  "Calendar") link beside them on the puzzle pages and lists (`/words`, `/connections`,
  `/hunt`, `/day/:date`), so it is obvious on a phone without knowing the title is a link.
- View As (admin) keeps working: going home must not drop the View As player.
- Test on the preview at phone width; on the dev branch with the advent calendar (tw-er4b).

A fix: readied at once (rule ready-without-asking).
