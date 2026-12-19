---
id: tw-2ese
title: "Xmas: a per-player setting to type a tag's ID instead of scanning it"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-daaw, tw-bjud]
resolved: 2026-12-19T19:52:07Z
---

## The ask

A per-player setting that gives a family member without a phone a box to type a tag's ID, in place of holding a phone to it. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> Can we add a system option to allow people to type in tags? I will enable it only for Esther similar to easy mode. Since she doesn't have a phone.

### What to build

- **Setting**: on the admin System screen, beside Easier mode and working the same way: a tick per family member, off by default, saved at once, stored by account ID, and on the admin API. It is separate from Easier mode. Don't hard-code a name.
- **The box**: a player with it on gets a small form on the home page, "Type a code" with a Go button (Enter submits). Nobody else sees it, and other players are not told who has it. View As shows the viewed player's setting.
- **What it takes**: the 4-character ID of a gift tag or a clue tag, ignoring case and spaces; also a pasted full `/g/<id>` or `/c/<id>` address. One box does for both, since no ID is ever both kinds: the app works out which and opens that tag's page, so everything after that is exactly as if the tag had been opened on a phone (registering a gift, place tags, stars right and wrong, too early, the finale's games, an unlocked present).
- **An unknown code**: say so kindly ("Nothing has that code. Check it and try again."), keep what was typed, record nothing.
- It shows in every phase in which opening a tag does something for a player, including before the games are on, in present opening and during the finale (`/play` too, so that the player can type a code without leaving the game).
- Player wording never says "tag" or "scan" (existing rule).

### Also: an "Enter Clue ID" page (added 2026-12-19)

The human, 2026-12-19 (verbatim), after hearing that the stars have no ID written on them:

> Okay, I'll plan for this better in the future. Let's add a page also for clues. It would be just an "Enter Clue ID" page, and I can make that work for her as well. For now, I'm just going to give her my phone, but it would be nice if she could.

- A player page at its own address (`/clue`), titled "Enter Clue ID", with one field and a Go button. It takes a clue tag's ID (or its full `/c/<id>` address) and opens that clue's page, exactly as opening the tag would. An unknown ID, or a present's, gets the kind "check it and try again" answer and records nothing.
- The page works for any signed-in family member, so that the human can write an ID on a future clue and send people there. Only a player with the setting on gets a link to it on their home page.
- It shares the code of "Type a code" above; that box still takes both kinds.

### Notes

- A box ID is not a tag ID. The present page's own box ID form in present opening is unchanged. If a box ID is typed here outside that, treat it as unknown: never say what it belongs to.
- The setting only shows the box. Tag addresses can already be opened by any signed-in player, so nothing new needs refusing there.

### Done when

- Tests: the setting on and off, each kind of tag, upper case and spaces, a full address, an unknown code, a box ID, and that the result is the same as opening the tag.
- Checked in a browser at tablet and desktop width as well as phone width, since this is for someone without a phone.
- The xmas-gifts spec, `openapi.yaml` and `llm-context.md` updated.
- On dev and running on the preview; its data is kept. Not to production without the human's go.
