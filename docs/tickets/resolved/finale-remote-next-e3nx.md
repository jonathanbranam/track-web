---
id: tw-e3nx
title: "Finale Remote: one clear Next button while a message is on"
kind: fix
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-577d]
resolved: 2026-12-22T22:26:11Z
---

## The ask

The human, on the preview, with the first story message on the TV (12/22, 4:32 PM ET): "which button should i press? Finish, end earl, end and go to the next?" The proposal below is advisor finale's, from that question. Due Wed 12/23 noon, for the finale's production release with tw-577d.

While a message is on (it has nothing to solve), the finale Remote shows one large main button, "Next", that does what "End and go to the next" does now.

- "Finish (solved)" is not shown for a message.
- "End early" is out of the way: small, or behind the other options.
- If the message is the last game, the main button says "Done". It ends the message; nothing follows.
- Puzzle and scan games keep their three buttons as they are.
- The warnings on the game that restores the system stay, whatever its kind.

Likely place: the buttons for the current game in `client-xmas/src/finale/RemotePage.tsx` (about lines 495-505). The same file has a second set of Finish and End early buttons (about line 394); make it agree for a message. In `docs/xmas/finale-placeholder.md`, step 5 of the play-through says "Messages: move on with "End and go to the next"": change it to the new button.

No server change, no migration, no new endpoint.

## How to verify

- In a browser on a throwaway instance loaded with the script, at phone size: the Remote on a message in the middle, on a message that is last, and on a puzzle. Screenshots. "Next" moves the TV to the next game; "Done" ends the last one.
- `npx tsc --noEmit -p client-xmas/tsconfig.app.json`, the client-xmas tests and bridle-check clean.
- Do not land on dev and do not restart or load the preview without the orchestrator's word: the human is playing there, and the preview serves client files live.

Model: Sonnet. Small; the worker on tw-577d can take it next.
