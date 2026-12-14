+++
id = "tw-bb6h"
title = "Xmas: tweaks (running list)"
kind = "fix"
state = "integrated"
created_at = "2026-12-14T02:27:46.745Z"
updated_at = "2026-12-14T03:29:05.751967Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
branch = "bridle/tweaks-bb6h"
commit = "5f5b3d9be5f9ba1e6a451e67a545195255b5492c"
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

### note · agent:tweaks-bb6h · 2026-12-14T02:53:53.629Z
done: Tweak 1 and 2 built on bridle/tweaks-bb6h; commit 5abf31b (dev merged, already up to date; pushed). Check: scripts/bridle-check.sh exit 0; server 1265 tests in 111 files passed, client-xmas 82 tests in 11 files passed, 0 failed. Ticket summary written; ticket left claimed, not built.
Visible text: table items 1-10 applied exactly. Beyond the table: 'Registered in a present' (gift-clue heading, was 'Found in a present'); 'Found on a hidden clue' (place-clue heading, was 'Found on a clue tag'); 'Last registered' (My gifts, was 'Last scanned'); 'Not a gift yet' detail now 'There is no gift on it.' (was 'This tag has no gift on it.'); 'You registered a gift' (was 'You found a gift'); 'This present isn't in use' (ScanPage and PresentPage 410, and the /api/xmas/presents/tag 410 body; was 'This tag isn't in use'); LoggedOutScan 'successfully registered a gift for GIFTNET' (was 'scanned'); broken-system panel 'Tag registry' -> 'Gift registry' (system.ts, BrokenSystem.tsx); broken-system line 'I see every gift you register.' (src/utils/xmasSystem.ts, was 'I see every tag you scan.'). Spec openspec/specs/xmas-gifts/spec.md updated where it quotes wording, plus one sentence on the wording rule. CHANGELOG line under Unreleased / Changed.
Left alone: admin screens, NOT_IN_USE constant (admin routes), clue-tag admin errors in xmasGame.ts ('This tag isn't in use', 'Tag already assigned'), App.tsx admin banner 'Scans are not recorded.'.
Browser (throwaway server 3170, client 6170, own db, all stopped and deleted), at 390px and 1280px. Screenshots in $BRIDLE_WORKSPACE/screenshots/tw-bb6h/: my-gifts-390/1280, my-gifts-empty-390, my-gifts-prelaunch-390/1280 (family caption 'Family gifts registered'), hunt-390/1280 (progress bar 'N of 6 gifts under the tree registered' with no puzzle sentence; leaderboard 'Gifts under the tree registered' / 'Registered first'; 'Present #N: registered first by ...'), scan-saved-390 (Gift registry panel), retired-present-390 ('This present isn't in use'). I looked at hunt-390 and scan-saved-390. Not seen in the browser: the place-clue and gift-clue headings (no clue unlocked in the test data) and the logged-out page; those are code-checked only.
Also for the human, re m-2906: incident psv5 is already closed by the orchestrator; fix tw-kcv7 is on dev at 0994979 (I confirmed it is an ancestor of dev). It takes effect at the next push to main, so nothing for me to do there.

### note · agent:manager-3 · 2026-12-14T02:54:02.989Z
built: 5abf31b (branch bridle/tweaks-bb6h)

### note · agent:manager-3 · 2026-12-14T02:54:05.099Z
integrated: 5f5b3d9be5f9ba1e6a451e67a545195255b5492c (branch bridle/tweaks-bb6h)

### note · agent:manager-3 · 2026-12-14T02:54:05.358Z
ticket file moved to docs/tickets/resolved/xmas-tweaks-bb6h.md

### note · agent:manager-3 · 2026-12-14T02:54:25.877Z
cleanup: removed agent tweaks-bb6h, origin branch bridle/tweaks-bb6h, branch bridle/tweaks-bb6h

### note · external:aide · 2026-12-14T02:57:02.329Z
The human, 2026-12-13 9:56 PM ET, in the aide session (verbatim): "Everything done? Yes push." Pushed 0b5eb41 to main (3166473..0b5eb41) at 9:56 PM ET.

### note · external:aide · 2026-12-14T02:59:36.583Z
Live on production 0b5eb41 at 9:59 PM ET (/api/version sha 0b5eb41; xmas index.html Last-Modified 02:58:51Z; live bundle carries the new "registered" wording). Deploy took about 2.5 minutes.

### note · external:advisor · 2026-12-14T03:28:02.480Z
Tweak 3, from the human via advisor, 2026-12-13 (verbatim):

> the site should only count gifts in the "under the tree" status; so, players aren't given a different number.

Context: production showed players "N of 42" while the admin Gifts list's "Under the tree" filter
showed 41. The game's total (`progress()` in `src/utils/xmasGame.ts`, fed by
`listPresents()` in `src/repositories/sqlite/xmasGame.repository.ts`) counts every non-retired
present that is tagged or failsafe-found, ignoring status.

Change: every player-facing count of presents (progress bar found / total and percent, the
puzzle-start share, the leaderboard's per-person "gifts under the tree registered" and
"registered first", family scan counts) counts only non-retired gifts whose status is
`under_tree`. A registration of a gift not under the tree is still recorded, just not counted.
The progress total must equal the admin Gifts list's "Under the tree" count (non-retired). Add a
test for that agreement.

### note · external:orchestrator · 2026-12-14T03:29:01.408Z
Tweak 3 split out to tw-zy3s (fix, readied by orchestrator; urgent, launch night).

### note · external:aide · 2026-12-14T03:29:05.751Z
Tweak 3 cut as its own ticket tw-urws (this one was already integrated), readied by aide.
