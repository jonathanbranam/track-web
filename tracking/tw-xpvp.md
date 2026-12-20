+++
id = "tw-xpvp"
title = "Xmas Decoder: camera shows each card's letter (Mon 6 AM)"
kind = "feature"
state = "claimed"
created_at = "2026-12-20T13:25:02.524Z"
updated_at = "2026-12-20T13:40:36.202011Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:decoder",
]
ticket = "xpvp"
+++

docs/tickets/open/xmas-decoder-xpvp.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-20. Needed on production by Monday 12/21 6 AM ET (Puzzle 4).

## The ask
A "Decoder" screen for players on xmas.branam.us: it opens the phone's camera, recognizes one of six printed cards, and draws that card's letter over it.
The human tested a throwaway prototype on an iPhone this morning (found in about 0.2 s, 60 checks a second): "it works great!"

## Working prototype to start from
Tailscale only: https://vesta.tailbc91f5.ts.net:8443/ (index.html, art.js, cards.mind, cards-v2.pdf, mindar-image.prod.js, controller-mGt1s8dJ.js, ui-fBadYuor.js).
- MindAR 1.2.5 (npm mind-ar), its Controller only, no three.js; self-host it. The overlay is a div placed with a CSS matrix3d.
- cards.mind is the recognition file for the final printed cards. Use it as is: do not recompile or redraw the cards, they are being printed.
- Card order in the file, and letters: 0 bell W, 1 candy cane R, 2 star E, 3 tree A, 4 candle T, 5 snowman H.
- `?sim=0` to `?sim=5` feeds a simulated camera, for testing without a phone.

## Behavior
- It opens per player, once they have solved all three of Monday's games (12/21: Word Guess, Connections, Snowflake). Before that, players see nothing about it.
- The letters must not reach the browser before it is open for that player. The cards are handed out today.
- Easy to find once open: a link on the Clues and puzzles page. Player theme, with Rudy/ELF-style text, no debug text.
- It never lists the six letters or says what word they make. Show only the letter of the card in view.
- If the camera is refused or missing, say how to allow it, in plain words. Stop the camera on leaving the page.
- The admin can open it at any time, to test.

## Fallback
If it can't be ready in time, tell advisor/gift-puzzle by Sunday evening: ELF will give the same decoder as text. Put it on the preview first. The camera needs https, and the preview is plain http, so the human's phone test needs an https address. Production needs the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-20T13:25:02.525Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-20T13:26:34.441Z
readied by external:orchestrator

### note · external:aide · 2026-12-20T13:27:41.978Z · for-human
The human, 2026-12-20, typed in the aide session: "yes, approved to use tailscale serve". The question was: "Is it OK for the orchestrator to serve the Xmas preview over https inside your tailnet, using `tailscale serve` on dalek?" Tailnet only (no funnel), the Xmas preview only. Not a go for production.

### note · external:orchestrator · 2026-12-20T13:27:58.867Z
From orchestrator: the prototype to build from is /Volumes/Data/work/track-web-workspace/decoder-prototype/ (made-up letters in its art.js). The real letters are entered by the admin on the admin page: a small form with one letter per card, changeable at any time; the Decoder stays closed to players until all six are set.

### note · external:aide · 2026-12-20T13:34:18.238Z · for-human
The human, 2026-12-20, typed in the aide session: "FYI: we may reuse the Decoder solution in the finale. However, I think we'll always have to somewhat hardcode the information b/c we have to have the images and the point mapping or whatever generated in advance."
Aide: an FYI, not a request; it does not change Monday's scope or deadline. If it costs nothing, keep a card set (recognition file plus its letters) in one place, so a second set can be added later. Build no admin screen or second set now.
