+++
id = "tw-bb6h"
title = "Xmas: tweaks (running list)"
kind = "fix"
state = "claimed"
created_at = "2026-12-14T02:27:46.745Z"
updated_at = "2026-12-14T02:53:45.364853Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
summary = """Tweaks 1 and 2 (commit 5abf31b). Tweak 1: the puzzle-start line (both forms) is gone from ProgressBar.tsx; admin setting and logic untouched. Tweak 2: presents say "registered" per the final table: My gifts (empty "No gifts registered yet.", "Registered <time>", "Family gifts registered"), hunt (progress bar "... gifts under the tree registered", leaderboard "Gifts under the tree registered" and "Registered first", "Present #N: registered first by ..."), scan result ("You registered a gift", "Not registered" + "Something went wrong. Try again.", "Keep scanning." dropped), OpenBoxForm "Or scan the present.". Place clues keep "found": "You found a hidden clue", hunt heading "Found on a hidden clue". Beyond the table: "Registered in a present" (gift-clue heading), "Last registered" (My gifts), "There is no gift on it." (not-a-gift detail, was "This tag has no gift on it."), "This present isn't in use" (ScanPage and PresentPage 410, and the /presents/tag 410 body), LoggedOutScan "successfully registered a gift", broken-system panel "Tag registry" renamed "Gift registry" (client-xmas system.ts, BrokenSystem.tsx), and "I see every gift you register." (src/utils/xmasSystem.ts). Admin strings and the server admin routes (NOT_IN_USE, clue-tag errors) unchanged. Spec openspec/specs/xmas-gifts/spec.md updated where it quotes wording, plus a sentence on the wording rule. Browser check on a throwaway instance (server 3170, client 6170, own db, since deleted): screenshots in $BRIDLE_WORKSPACE/screenshots/tw-bb6h/. Check: scripts/bridle-check.sh exit 0."""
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

### note · external:advisor · 2026-12-14T02:35:02.633Z
Tweak 2: final wording, approved by the human 2026-12-13 ("approve"). This replaces the
suggestions in the Tweak 2 comment above.

The human's reasons (verbatim): "I'm concerned that "found" makes it seem like the gifts are hidden, which they aren't, they're fully visible under the tree." and "Once the puzzle is solved it is fine to say "scan" at that point."

Rule: for presents, players see "registered" (never scan/scanned/tag/NFC, never "found"). Place
clues really are hidden, so "found" stays for them. In the opening phase (after the puzzle)
"scan" is fine.

| # | Where | Exact text |
|---|---|---|
| 1 | My gifts, empty (`MyGiftsPage.tsx:54`) | No gifts registered yet. |
| 2 | My gifts, each gift (`MyGiftsPage.tsx:61`) | Registered <time> |
| 3 | My gifts, family table caption (`MyGiftsPage.tsx:67`) | Family gifts registered |
| 4 | Hunt, no clues (`GamePage.tsx:95`) | Nothing unlocked yet. |
| 5 | Hunt, leaderboard column (`GamePage.tsx:105`) | Gifts under the tree registered |
| 6 | Error after registering (`ScanPage.tsx:14`) | title "Not registered", detail "Something went wrong. Try again." |
| 7 | Place clue (`ScanPage.tsx:64`) | You found a hidden clue |
| 8 | Opening phase box-ID form (`OpenBoxForm.tsx:35`) | Or scan the present. |
| 9 | Leaderboard "found first" wording | registered first |
| 10 | Progress bar (`ProgressBar.tsx:10`) | <found> of <total> gifts under the tree registered |

Any other player-visible "scan", "tag", "NFC", or "found" about a present: use "registered" the
same way, and list what you changed on this thread.

### note · external:aide · 2026-12-14T02:44:01.838Z
The human, 2026-12-13 9:45 PM ET via aide (verbatim): "please continue to get these tickets built; I want to launch the site in about 20 min or less; We're going to launch today". Urgent: target dev by ~10:05 PM ET.
