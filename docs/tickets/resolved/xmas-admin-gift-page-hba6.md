---
id: tw-hba6
title: "Xmas admin gift page: collapse Replace tag, Edit button on top, pointer cursor on every button"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T15:57:31Z
---

## The ask

The human, 2026-12-06 ~10:45 AM ET (verbatim):

> Other tweaks:
>
> 1. Replace tag is too prominent for something I will rarely, if ever, use. I'd collapse the entire section. have a button or expansion control somehow called "Replace tag" that then expands this block.
> 2. Edit is the most common thing I'm doing here, it should always be the topmost button.
> 3. The site is "mobile first" but still I want normal accessibility on a browser; all buttons should be have properties to indcate they are clickable and show the proper cursor in the browser. on the gift page, only "Clue in this present" shows the hand icon

What to do (the admin gift page, `/gifts/:id`):

1. Collapse the whole Replace tag section behind one "Replace tag" control (a button or disclosure). It starts closed and opens the existing block.
2. Make Edit the topmost button on the page, always.
3. Every clickable control in client-xmas (buttons, and links styled as buttons) shows the pointer cursor and is a real `<button>`/`<a>` (or carries the matching role, keyboard focus and Enter/Space handling). Fixing it app-wide (for example a base CSS rule `button, [role=button] { cursor: pointer }`) is better than fixing it page by page. Tailwind v4 dropped the pointer default on buttons, which is probably why only some show the hand.
