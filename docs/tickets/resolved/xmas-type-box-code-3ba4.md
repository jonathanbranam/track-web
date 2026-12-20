---
id: tw-3ba4
title: "Xmas: \"Type a code\" takes the box code written on the present"
kind: fix
created: 2026-12-20
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-2ese]
resolved: 2026-12-20T02:10:04Z
---

## The ask

Filed by the aide for the human, 2026-12-19. High priority: wanted in the next release, with tw-dsq5.

### The human's words (verbatim)

> for the xmas site, typing the code is the box code right?

Told that it takes the tag's ID and not the box code:

> no, it should be the box code, otherwise that is impossible and useless

This replaces the note in tw-2ese that a box ID typed there is unknown. The setting is for Esther, who has no phone and can read only what is written on a present.

### Today

`GET /api/xmas/codes` (`src/routes/xmas.ts`) looks a typed code up only among tags ("A box ID is simply not a code"). A box code gets "Nothing has that code."

### What to build

- "Type a code" (home page and `/play`, shown to players with Typing codes on) takes a present's **box code**, any case, spaces ignored. It opens that present's page exactly as holding a phone to its tag would: registering it, an unlocked present, the finale's games, a retired one.
- Tag IDs and full addresses keep working. No ID is ever both a box code and a tag ID, so there is nothing to choose.
- A present with no tag has no page to open: answer as for an unknown code. The same for "Enter Clue ID" (`/clue`), which stays for clue IDs only.
- The server takes a box code only from a player with the setting on (the admin too; in View As, the viewed player's setting), so nobody else can look up presents by box code.
- The answer says nothing of whose present it is or what is in it beyond what that page shows already.
- The label says what to type, e.g. "Type the code on the present", without "tag" or "scan" (existing rule). It must still make sense for a clue's ID.
- The System screen's text for Typing codes says it takes the box code.
- The present page's own box ID form in present opening is unchanged. No migration.
- Update the xmas-gifts spec, `openapi.yaml` and `llm-context.md`.

### Done when

- Tests: a box code in capitals, in lower case and with spaces; the result is the same as opening its tag; a tag ID and an address still work; a present with no tag; a retired one; a player without the setting gets the unknown answer for a box code; `/clue` refuses one.
- A browser check at phone, tablet and desktop width: a box code typed on the home page registers the present.
- On dev and the preview, data kept. To production on the human's go.
