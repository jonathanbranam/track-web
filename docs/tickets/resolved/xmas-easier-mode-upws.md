---
id: tw-upws
title: "Xmas: easier mode, a per-player flag that stops Rudy's shuffling"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcqy, tw-3yd2, tw-a9ea]
resolved: 2026-12-18T16:55:43Z
---

## The ask

A per-player "make the game easier" flag for the xmas site. Its first effect: Rudy never shuffles the board for that player. **Wanted by Saturday 2026-12-19**, with the Snowflake game (tw-kcqy).

The human, 2026-12-18 (verbatim):

> The system randomly shuffling is good but it really frustrates Esther so that is the first behavior that needs a flag for "make the game easier" - remove the random shuffling from connections and spelling bee and future similar games.

## What to build

- A flag per family member, off by default, stored by user ID (additive migration).
- With it on, Rudy's idle shuffle never runs for that player in Connections, nor in the Spelling Bee style game (tw-kcqy). Whichever of the two tickets lands second connects them.
- Everyone else's games are unchanged. The player's own Shuffle button stays for everyone.
- The flag is general: future games with random shuffling follow it, and other "easier" behaviour can be added to it later. Say so in the spec.

## Details (the advisor's, not the human's)

- The admin sets it with a toggle per family member on an admin screen, and over the admin API. The human sets it for Esther on production, and for Alice or another test player on the preview. Don't hard-code a name or ID.
- The player isn't told about the flag, and nothing shows it to other players.
- View As shows the viewed player's setting.
- "Shuffling" here means Rudy's idle shuffle only. The other cosmetic glitches stay, including the Shuffle button's occasional scatter and return.
- Hints for flagged players (tw-3yd2) should use this same flag, not a second one. That ticket is still on hold; don't build hints here.

## Done when

- Tests show the idle shuffle off for a flagged player and unchanged for others.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated.
- It is on the preview. Production needs the human's go to push to main.
