---
id: tw-pd77
title: "Xmas: make the Rudy may lie warning stand out"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-ebmj]
resolved: 2026-12-19T21:07:57Z
---

## The ask

Make the password page's warning that Rudy may lie stand out. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> also the place where is says "Rudy may lie today" needs styling to make it stand out; maybe in red or underlined or both

### Today

`client-xmas/src/words/WordGamePage.tsx`, the line under the title: "Warning: Rudy may lie about one letter today." runs on at the end of the small gray line with the date, letters and tries, in the same gray. It is easy to miss.

### What to build

- Put the warning on its own line, right under the date line, in bold, red and underlined, at normal text size rather than small.
- Use the theme's soft red for text (`text-red-300` or `text-red-400`). In the green theme (`client-xmas/src/themes.css`) those colors are a pale green, so there the bold and underline must carry it.
- The words stay as they are, and so does when it shows: only on a day Rudy may lie, and only until the game is over.

### Done when

- Screenshots at phone width in each of the three color themes, on a day with the warning; a day without it looks as before.
- On dev and the preview, data kept. To production on the human's go.

It touches the same file as tw-ebmj (Try again button), so one worker can do both.
