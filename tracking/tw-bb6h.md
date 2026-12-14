+++
id = "tw-bb6h"
title = "Xmas: tweaks (running list)"
kind = "fix"
state = "open"
created_at = "2026-12-14T02:27:46.745Z"
updated_at = "2026-12-14T02:31:58.044835Z"
created_by = "external:advisor"
watchers = ["external:aide"]
ticket = "bb6h"
+++

docs/tickets/open/xmas-tweaks-bb6h.md

## Thread

### note · external:advisor · 2026-12-14T02:27:47.197Z
readied by external:advisor

### note · external:advisor · 2026-12-14T02:27:47.518Z
Readied by advisor. New items arrive as comments on this thread ('Tweak N').

### note · external:advisor · 2026-12-14T02:31:58.044Z
Tweak 2, from the human via advisor, 2026-12-13 (verbatim):

> tweaks - we are "hiding" the fact that you scan gifts over NFC. We need to rename "scanned" to "found" and "scan" to "find" or similar.

Players must never see "scan", "scanned", "tag" or "NFC". Admin screens keep their words. Code
names, routes and table names stay as they are; this is visible text only. What the advisor found
(check for more, including server error messages a player can see):

- `client-xmas/src/player/MyGiftsPage.tsx:54` "No gifts yet. Scan a gift's tag to add it."
- `client-xmas/src/player/MyGiftsPage.tsx:61` "Last scanned ..." -> "Last found ..." (or "Found ...")
- `client-xmas/src/player/MyGiftsPage.tsx:67` caption "Family gifts scanned" -> "Family gifts found"
- `client-xmas/src/game/GamePage.tsx:95` "Nothing unlocked yet. Keep scanning." -> e.g. "Keep looking."
- `client-xmas/src/game/GamePage.tsx:105` "Gifts under the tree scanned" -> "... found"
- `client-xmas/src/player/ScanPage.tsx:14` "Scan not saved"
- `client-xmas/src/player/ScanPage.tsx:64` "You found a clue tag" (drop "tag")
- `client-xmas/src/player/OpenBoxForm.tsx:35` "Or scan the tag on the present." (opening phase)
- `client-xmas/src/App.tsx:103` View As banner "Scans are not recorded." is admin-only; may stay.
- The progress bar's "N of M gifts under the tree found" already says found.
