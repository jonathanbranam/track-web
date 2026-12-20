---
id: tw-xpvp
title: "Xmas Decoder: camera shows each card's letter (Mon 6 AM)"
kind: feature
created: 2026-12-20
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

From the human, via advisor (gift-puzzle), 2026-12-20. Puzzle 4: **needed on production by Monday 12/21 6 AM Eastern**, so on the preview by this afternoon. The human tried a throwaway prototype on their iPhone this morning (a card found in about 0.2 s): "it works great!"

### What to build

A "Decoder" screen for players on xmas.branam.us. It opens the phone's camera, recognizes one of six printed cards, and draws that card's letter over it.

- **Opens per player**, once that player has solved all three of Monday's games (12/21: Word Guess, Connections, Snowflake). Before that, players see nothing about it. The admin can open it at any time, to test; View As shows what that player would see.
- **Easy to find once open:** a link on the Clues and puzzles page. Player theme, Rudy/ELF-style text, no debug text (no "checks a second", no card names).
- **Only the letter of the card in view.** It never lists the six letters or says what word they make.
- **Camera refused or missing:** say how to allow it, in plain words. Stop the camera on leaving the page, and when the page is hidden.

### The letters must not leak

The cards are handed out today, before the decoder opens.

- The letters live on the server only. An endpoint gives them to a player for whom the decoder is open, and refuses everyone else. Best: one card's letter at a time, asked for when that card is first seen, so no response holds all six.
- **This repository is public: never write the letters in it** (code, tests, tickets, threads, commit messages, screenshots). The card order in the recognition file is bell, candy cane, star, tree, candle, snowman; the real letters are in `art.js` of the prototype folder below, on this machine only. Store them as data (a setting or row the admin enters, like the other puzzle answers), with made-up letters in tests.
- Keep them out of client code, static files, source maps, `openapi.yaml`, the changelog and the spec (say "its letter").
- The prototype's `art.js` holds the letters: never ship it or copy it into the client.

### How

- The prototype is in `/Volumes/Data/work/dalek-home-work/dalek-home/.bridle/tmp/decoder-prototype/` (also https://vesta.tailbc91f5.ts.net:8443/, on Tailscale). `index.html` has the whole method: MindAR 1.2.5, its Controller only, no three.js, and the overlay is a div placed with a CSS `matrix3d`. Keep that math and the camera settings.
- **Self-host MindAR as static files, outside the Vite bundle** (2.2 MB; the production box is a t4g.micro, and big bundles have taken it down: the Phaser rule in CLAUDE.md). `mindar-image.prod.js` imports `controller-mGt1s8dJ.js` and `ui-fBadYuor.js`: ship the three unchanged, e.g. in a `client-xmas/public/` folder (Vite copies it as is), and load them at run time only on the Decoder page, so Vite doesn't process them and no other page downloads them. Include MindAR's license.
- **`cards.mind` as it is** (3.1 MB, sha256 227774d604e5...). Do not recompile it or redraw the cards: they are being printed.
- Check that production's Caddyfile serves these files (types, caching, compression) and sends no header that blocks the camera. If the Caddyfile must change, say so on the thread.
- The page must not reload itself while the camera is running (the update check of tw-dsq5, being changed in tw-5ppk): show the bar instead, as for a game.
- The existing pattern for opening something after a day's games is in the xmas code: reuse it. Avoid a migration if you can (next free number: 0085).
- Update the xmas-gifts spec and the changelog.

### Done when

- Tests: refused before all three of 12/21's games are solved by that player (two of three is not enough; another player's solves don't count), open after, open to the admin, and no listing response or refusal contains a letter.
- A browser check at phone width with the prototype's simulated camera (`?sim=0` to `?sim=5`; a development-only switch, not in the production build): each of the six cards shows its own letter, placed on the card; no card shows nothing; camera refused shows the help. Screenshots on the thread.
- A search of the built `client-xmas/dist` finds neither the letter list nor the card names next to letters.
- `client-xmas`'s build time and main bundle size are about what they were.
- On dev and the preview, data kept. The human then tries it on their iPhone, which needs an https address for the preview (the orchestrator arranges it): say on the thread which preview port it needs, and whether sign-in works when the page is opened through an https proxy.
- Production is the human's separate go.

### Fallback

If it looks at risk, tell the orchestrator early: ELF would give the same decoder as text, and that must be decided by this evening (12/20).
