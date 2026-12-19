---
id: tw-ebmj
title: "Xmas: Try again should look like a button"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T21:07:39Z
---

## The ask

Make "Try again" on a lost password and a lost Connections look like a button. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> josiah said "try again" doesn't look like a button. what is the styling on it?

### Today

- **Password** (`client-xmas/src/words/WordGamePage.tsx`, the retry button): it uses `wg-key`, the keyboard key's style: a flat dark green bar the full width, no visible border, capitals, between Rudy's line and the guesses. With the keyboard gone there is nothing beside it to say it can be pressed.
- **Connections** (`client-xmas/src/connections/ConnGamePage.tsx`): dark green with a thin gray border, so somewhat better, but not the same.

### What to build

- One look for both: the red of the site's alert buttons (as the red game buttons on the home page: red fill, bright border, bold text), centered, about as wide as its words with generous padding rather than a full-width bar, at least 48 px high, with a visible pressed state.
- The words stay "Try again". While a Connections wait runs it stays disabled and faded with its countdown, as now.
- Readable and clearly a button in all three color themes (`client-xmas/src/themes.css`).
- Nothing else about retrying changes.

### Done when

- Screenshots at phone width of both, in each theme, and of the Connections countdown.
- On dev and the preview, data kept. To production on the human's go.
