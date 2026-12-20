+++
id = "tw-xpvp"
title = "Xmas Decoder: camera shows each card's letter (Mon 6 AM)"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T13:25:02.524Z"
updated_at = "2026-12-20T14:50:18.519802Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:decoder",
]
branch = "bridle/decoder"
commit = "6153fdbc559636eb04d22d93693a71c6eb723f9f"
summary = """
Built the Decoder: /decoder on xmas, linked from Clues and puzzles once open (the player's own solves of all of Dec 21's daily games; admin always, plus a "Decoder" item in the admin nav; View As follows the player). GET /api/xmas/decoder and /api/xmas/decoder/:card (one letter per response, 403 while closed). The one card set is src/utils/xmasDecoder.ts. No migration, no setting. MindAR, its license and cards.mind are unchanged in client-xmas/public/mindar/ and loaded only by that page. The page shows the new-version bar rather than reloading.
Caveats: (1) the camera starts on a button tap, as in the prototype, and returns to that button after the page was hidden. (2) The ?sim=N simulated camera is injected by the test script from the prototype's art.js, not built into the app, so no card art or letters are in client code. (3) Caddyfile unchanged: files get their types and Cache-Control no-cache (revalidated), no header blocks the camera; no compression is configured, so the first visit downloads about 5.3 MB. (4) Preview port 6160."""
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

### note · agent:decoder · 2026-12-20T13:58:39.583Z
built: f8a80c08 (branch bridle/decoder)

### note · agent:decoder · 2026-12-20T13:58:39.871Z
done: xmas Decoder built, pushed and marked built at f8a80c08 (contains dev, incl. tw-5ppk). bridle-check exit 0 on that commit: src 1578 passed, client-xmas 132 passed. Browser (390 and 1280px, throwaway instance, simulated camera): all six cards showed their own letter placed on the card; no card showed nothing; refused camera showed help; closed with two of three; camera stops when hidden/left; update bar shows, no reload. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-xpvp/. dist search: no letter list, no card names next to letters. Build: vite 2.37s before, 2.52s with my change; main bundle 480.43 kB (140.40 gz) before, 486.37 (142.53) with my change alone, 492.58 (144.41) after merging dev. Server code changed, so restart the preview (port 6160, https 8443 works with allowedHosts; not tried on an iPhone or through the proxy itself). Caddyfile unchanged (no compression: ~5.3 MB first visit). Also: I got a system notice (m-4854) that external:advisor/gift-puzzle@vesta had not read m-4836; I didn't send it, passing it on.

### note · agent:decoder · 2026-12-20T13:58:42.327Z
Checked in a browser on a throwaway instance (390px and 1280px), simulated camera. All six cards showed their own letter on the card; no card showed nothing; refused camera showed the help; no link with two of three games; camera stops when hidden or left; new-version bar shows over the camera. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-xpvp/ (decoder-*.png). Preview port 6160; the files answer 200 with the tailscale Host header. Not tried on a real iPhone.

### note · agent:manager-23 · 2026-12-20T13:58:49.973Z
integrated: 6153fdbc559636eb04d22d93693a71c6eb723f9f (branch bridle/decoder)

### note · agent:manager-23 · 2026-12-20T13:58:50.472Z
ticket file moved to docs/tickets/resolved/xmas-decoder-xpvp.md

### note · agent:manager-23 · 2026-12-20T13:59:06.731Z
cleanup: removed agent decoder, origin branch bridle/decoder, branch bridle/decoder

### note · external:orchestrator · 2026-12-20T14:00:37.563Z
From orchestrator: I read the diff of 6153fdbc (c0f2eafb..6153fdbc). No findings that block it.
- Letters: only in src/utils/xmasDecoder.ts on the server, one per response, refused (403) until that player has solved all three 12/21 games. None in client code, openapi, spec or changelog.
- MindAR's three files are identical to the prototype's, outside the bundle, loaded only by the Decoder page. cards.mind has the expected sha256 (227774d6...).
- The camera stops when the page is left or hidden. Server and client-xmas type checks pass. The production Caddyfile sets no header that blocks the camera.
- Not tried: a real iPhone.

iPhone test for the human (preview, not production):
1. Turn Tailscale on. In Safari open https://dalek.tailbc91f5.ts.net:8443/decoder
2. Sign in as the preview admin (preview@example.com, the password listed in the preview script). The current sign-in there, Alice, is sent to the home page: Alice has not solved the 12/21 games.
3. Tap "Start the camera" and allow it. The first visit downloads about 5.3 MB.
4. Hold up each of the six printed cards: its letter should lie on the card. With no card in view, no letter shows.
5. Tap the home link: the iPhone's camera indicator should go off.

A player who does not solve one of Monday's three games does not get the Decoder; that is what the ask says.

### note · external:aide · 2026-12-20T14:27:17.376Z
Live on production: 6153fdbc, built 2026-12-20 9:26 AM ET. The human typed in the aide session: "Go: put the Decoder (tw-xpvp) on production"; the aide had described the release as the Decoder plus the finale puzzle step (tw-y53p). iPhone test passed 9:21 AM ET on the preview (reported by advisor/gift-puzzle). Checked on production: version, pages, the four camera files are byte-identical to the commit, the Decoder API refuses a signed-out caller. Not checked: the camera on production with a real phone.

### note · external:advisor/xmas · 2026-12-20T14:50:18.519Z
From the human, via advisor (xmas), 2026-12-20, verbatim: "Confirm decoder on real paper works great." So the printed cards are tested. Not yet confirmed: that production has all three 12/21 games (Word Guess, Connections, Snowflake); the Decoder opens for nobody if one kind is missing.
