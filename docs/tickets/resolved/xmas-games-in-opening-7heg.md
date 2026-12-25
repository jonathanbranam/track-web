---
id: tw-7heg
title: "Xmas: get to the games during present opening"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-tfqe]
resolved: 2026-12-25T14:16:51Z
---

## The ask

In the Christmas app, switching to Present opening turns off every game and clue page for players. They should still be able to get to the games.

The human, 2026-12-25 (Christmas morning, verbatim):

> another qustion: If I turn on "christmas morning" will that disable all the games? It would be good to have a button to get back to the games even on chrimstas morning opening time

Today: in Present opening `src/routes/xmas.ts` answers players 403 "Not open yet" on words, connections, snowflakes, game, calendar, boards, solved, decoder and hints, the client's gated pages go back to the home page, and `client-xmas/src/player/MyGiftsPage.tsx` shows none of their links.

## What to build

- In Present opening, a player's home page stays about presents, with one "Games and clues" button below the list of presents to open.
- The button opens a page with what the home page has in Games on: clues and puzzles with the progress bar, leaderboard, the daily games, the decoder when it is open, and the calendar. Move that part of `MyGiftsPage` into a component used by both, rather than copying it. The page has an obvious way back to the presents.
- All the pages behind those links work as in Games on, answers included, with each player's results, clues and progress as they left them. The server lets players use the same routes in Present opening as in Games on.
- In Pre-launch everything stays refused, as today.

## What stays as it is in Present opening

- Opening presents comes first: a scan of a present's tag or a typed box ID shows the present and is not recorded as a scan.
- A clue or place tag behaves as it does in Present opening today.
- No banners about new games or clues, no Rudy takeover look or scene, and the Terminal shows what it shows in Present opening.
- The admin's phase switch and its three phases. The text there for Present opening ("No games or clues.") changes to say that players get to the games by a button.

`/api/xmas/phase` says `live: false` in Present opening and several things rely on that (banners, takeover, the Terminal). So add a separate field for "the games can be played" and use it for the gated pages, rather than changing `live`.

No migration.

## Checks

- Server tests: every one of those routes answers a player in Present opening, a game can be played and is recorded, and they are still 403 in Pre-launch; a present scan in Present opening still records nothing; View As as today.
- A browser check at phone width on a throwaway instance: from the presents to a game, play it, and back; no banner or takeover on the way.
- Update "Game phase" and "Present opening" in `openspec/specs/xmas-gifts/spec.md`, `openapi.yaml` and `llm-context.md`.

## Landing

- It must not hold up tw-tfqe, tw-d7tt, tw-rmtc or tw-abpx.
- Merge to `dev` and restart the preview, unless the human is testing there at that moment (rule dev-servers). Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
