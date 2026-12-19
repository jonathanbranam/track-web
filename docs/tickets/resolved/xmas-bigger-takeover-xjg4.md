---
id: tw-xjg4
title: "Xmas: make Rudy's takeover change the whole site"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-twq8]
related: []
resolved: 2026-12-19T22:58:47Z
---

## The ask

When Rudy takes over (stage 3), the whole site should visibly change, not only the page after a scan. Filed by advisor xmas for the human, 2026-12-19. Agreed: A, B and C below, built after tw-twq8.

### The human's words, 2026-12-19 (verbatim)

> One question for the "takeover" it seems like there isn't a big change on the site; can we expand that some way? Make a new ticket and give some suggestions; Also considering moving that back another day perhaps, but that's an easy change

Asked which of the suggestions they want and whether Monday is right, with A, B and C recommended:

> Yes good ideas. I want to delay to Monday to give us time. I'll make that change. I approve this on dev, but AFTER my next request

The next request is tw-twq8 (the TV's puzzles screen and buttons).

### Today

Stage 3 starts on the admin's date (`stageDates.takeover`; 2026-12-20, 6 AM ET on the preview). It changes only:

- **the page after scanning a gift** (`client-xmas/src/player/BrokenSystem.tsx`): red colors, a small eye, "SYSTEM HIJACKED", Rudy's own lines and errors;
- **the TV** (`client-xmas/src/terminal/`): red background and borders, and the status line.

The home page, Clues and puzzles, the daily games and the calendar look the same as the day before. A player who scans nothing that day sees no takeover at all.

### The suggestions, as shown to the human

- **A. The moment it happens.** The first time each player opens the site after the takeover, a full-screen scene: ELF starts a message, is cut off, the screen breaks up, the eye opens, and Rudy types "{system} belongs to me now." A tap goes on to the site. Once per player, about 10 seconds, with a Skip. The TV plays it too when the stage changes.
- **B. The whole site in Rudy's colors.** From then on every player page is dark red with Rudy's eye in the header, whatever theme is set, and the header says it is under Rudy's control.
- **C. Rudy talks on every page.** One short line at the top of the home page, the Clues and puzzles page and the calendar, from a list the admin can edit, as with his other lines.
- **D. Rudy relabels things.** For example "My gifts" becomes "MY gifts. - Rudy" and the calendar heading "N days until Christmas is CANCELLED". Labels only.
- **E. ELF breaks through.** Now and then Rudy's line flickers and a few words from ELF show, then are gone. Story only, never a clue.

### What to build: A, B and C

Not D or E, unless the human asks for them.

- **A**: kept per player on the device (local storage), so no migration. Not shown over a scan's page or in View As. On the TV it plays once when the stage turns to 3 while the board is showing, then the board returns.
- **B**: the stage 3 colors as one more set of the theme variables in `client-xmas/src/themes.css`, put on while the stage is 3, so pages need no change of their own. The daily games' letter and group colors stay clearly different from each other.
- **C**: use the admin's existing stage 3 lines (`lines[3]` on System), not a new list. With none set, no line shows.

### Whatever is chosen

- It is display only: nothing is locked, and no game, clue or puzzle works differently. Links and buttons stay easy to find and read.
- It says nothing about a puzzle or a clue.
- It follows the stage, so restoring the system on Christmas Eve (stage 4) puts the whole site back at once: that contrast is the payoff. Pre-launch, Present opening and the admin's pages are not affected.
- No full-screen flashing, and a still version with reduced motion, as the broken-system page does now.
- The admin can see it before the day, as with the stage previews (`/system/preview/:stage`), and it follows the preview's fake date.

### The date

The human is moving the takeover to Monday 2026-12-21, 6 AM ET, so this is wanted live by Sunday evening. Moving it needs no code: the admin's System screen, "Stage 3 (takeover) starts".
