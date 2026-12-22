---
id: tw-r37c
title: "Xmas: a banner pointing to Put them in order until it's solved"
kind: feature
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-22T11:17:02Z
---

## The ask

The human, 2026-12-21 11:36 PM ET, after playing the ordered tag puzzle (tw-cz39) on the preview and
not finding the order screen: "there should be a banner pointing to that until it's solved".
(Human via advisor/gift-puzzle; triage asked for by aide, 2026-12-22 6:02 AM ET.)

Today the only ways to /order/<id> are the button on the scan page after a find, and the card on
Clues and puzzles (/hunt). A player who leaves the scan page (or types codes) doesn't see one on
the home page.

- Show a banner on the player's home page (and wherever the site's other banners show, if there is
  a common place) for each ordered tag puzzle the player has begun (found at least one tag) and not
  yet solved, linking to /order/<id>. The same text as the Clues and puzzles card is fine: "Put them
  in order" once all are found, "Keep finding them" before, with "You have found N of M".
- Gone once the player has solved it. Nothing shows before the player's first find, so it gives
  nothing away.
- Works with View As like the rest of the home page.

Due: it was wanted by Tue 12/22 6 AM ET, when Tuesday's puzzle (an ordered tag puzzle of five
pictures) opened on production. It is already late, so land it as soon as it is right.

## Scope

A small client-xmas change. Reuse the data and wording behind the /hunt card and the existing
banner components; no migration. If the home page needs a server field, say so on the thread.

## How to verify

- Tests: no banner before the first find; "Keep finding them" with N of M; "Put them in order" once
  all are found; no banner once solved; the link goes to /order/<id>.
- The type checks of the server and client-xmas, and the project check, pass.
- Before landing, click it through at phone width on your own throwaway instance (a worker can't be
  respawned on a landed ticket).

On the preview: player Alice has found all five tags of tag puzzle 2 and not solved it. Only look:
don't solve it for her, don't reset her and don't change the preview's data. The human is playing
as her.
