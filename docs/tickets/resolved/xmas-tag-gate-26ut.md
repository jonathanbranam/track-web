---
id: tw-26ut
title: "Xmas: a tag puzzle can wait until the player has solved another puzzle"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-95wa]
related: []
resolved: 2026-12-18T23:26:04Z
---

## The ask

A tag puzzle (tw-95wa) can require another puzzle to be solved first. The human asked for it on 2026-12-18, for the stars that open 2026-12-19 at 6 AM ET. The stars don't wait for it.

### The human's words, 2026-12-18 (verbatim, voice, via advisor gift-puzzle)

> can we build something to gate this so that you can't actually scan the right thing? Scanning the right clue doesn't even work until you've solved connections. That would be a little bit better and is probably a useful thing that we could have later: that dependency, that interrelation.

The rest is the two advisors' design.

## What to build

- A tag puzzle has an optional **"Opens after"**: one password, Connections grid, Snowflake, hunt clue or other tag puzzle (solved means its right tag was opened). Chains are fine; a loop is refused. Set on the admin screen and through the API, and changeable at any time without touching the tags.
- **Per player:** a player's own solve opens it for that player only.
- **Solved** also counts the thing being given to the player by the admin, or shared with the family from the share date. So a password failed for good doesn't lock anyone out for ever.
- It opens for a player when the launch time has passed **and** the requirement is met.
- **Until then every tag in it, right or wrong, shows the same too-early message** as before the launch time. Nothing says what it is waiting for, or which is right.
- An early scan is not kept: the player has to come back after solving.
- The admin sees, per player, whether it is open and what it waits for. If the required puzzle is deleted, the admin is warned and the requirement goes away.

First use: the stars require the 2026-12-19 Connections grid.

## Done when

- Tests: each kind of requirement; one player's solve doesn't open it for another; admin-given and shared count; right and wrong tags answer the same while closed; an early scan isn't kept; setting it on a puzzle already in use; loops refused.
- Checked in a browser, with a screenshot of the admin screen named on this thread. Docs and spec updated. On dev and the preview; production needs the human's go.
