---
id: tw-6u7p
title: "Xmas: a lost game that can be retried counts as unfinished"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bjud]
resolved: 2026-12-19T19:57:45Z
---

## The ask

A follow-up to tw-bjud (grouped banners): a daily game the player lost but can try again counts as unfinished on the home page's buttons. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim, via aide)

Asked whether lost games that can be retried should count as unfinished (recommended: yes):

> Yes agree with suggestions

### Why

tw-bjud's ask said a lost game does not count, because the advisor believed it could not be played again. Passwords and Connections can be retried. As built, a player with a lost grid can see "All done" although solving it may be what opens the next puzzle (the right star opens only after the 12/19 Connections is solved).

### What to build

- In `client-xmas/src/unfinished.ts`, **unfinished** means released and not solved, as long as the player can play it or try it again. A lost password or Connections grid counts, also while a grid's retry wait is running. "All done" shows only when every released game is solved.
- The button's count, red style, named day and direct link follow from that, with no other change. With a lost game as the only unfinished one, the button opens that game, where "Try again" is.
- The banner does not change: it counts only today's games the player has not opened.

### Done when

- Tests: a lost password and a lost grid (with and without a wait) count; all solved says "All done"; a lost game alone links to that game.
- The xmas-gifts spec ("Unfinished games on the home page") and `llm-context.md` updated.
- On dev and the preview, data kept. It goes to production together with tw-bjud, on the human's go: tw-bjud should not go without it.
