+++
id = "tw-9cye"
title = "Xmas gift scan page: put the clue banner at the top"
kind = "fix"
state = "integrated"
created_at = "2026-12-20T14:36:33.955Z"
updated_at = "2026-12-20T14:55:07.041070Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:scan-clue",
]
priority = "urgent"
priority_at = "2026-12-20T14:37:29.841363Z"
branch = "bridle/scan-clue"
commit = "67d31d8df399d32f4a43b7533122e87555d73c4c"
summary = "A scanned gift whose clue is open now shows, in place of the GIFTNET card: 'It is on your list.', the clue card (Clue.tsx, highlighted, no link), Clues and puzzles, Home. POST /api/xmas/scans adds 'clue' only when open to that player (not when the scan leads to a present page) and marks only that clue seen; View As records nothing. The new-clue banner recounts after the scan, so it drops that clue. No migration. My gifts (/found/<ref>) is unchanged and keeps the bottom link. A scanned place tag at /g/ is unchanged too. Under View As the banner still counts the clue, as nothing is marked."
ticket = "9cye"
+++

docs/tickets/open/xmas-scan-banner-9cye.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-20 9:36 AM ET, looking at a screenshot of /g/<publicId> on the preview (Bob, at phone size, after scanning a box that has a message for them):

> The only issue here is the gift scan page that clue banner is at the bottom and hard to notice

(typo fixed: "jotice")

Now: "A clue is waiting for you. Read it." is below the whole GIFTNET card, at the bottom of a phone screen. At the top there is only the small general "1 new clue. Tap to see." banner, above "3 new games to play".

Ask: when the scanned gift has a clue for this player, show "A clue is waiting for you. Read it." at the top of the page, above the GIFTNET card, and make it stand out. Suggestion from the advisor: don't also show the general "1 new clue" banner for that same clue, so there is one clear thing to tap. A gift with no clue for the player must look exactly as it does now (no hint that a clue exists).

When: wanted today (Sun 12/20) if it is small. The family's boxes go under the tree today and this page is how they learn which one is theirs. Preview first; production needs the human's go as usual.

To see it on the preview: Bob, /g/rkpm (has a clue) and /g/vghx (has none for Bob). The test clues are still loaded.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-20T14:36:33.955Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-12-20T14:36:50.835Z
From the human, via advisor (gift-puzzle), 2026-12-20: "On a phone that is likely off screen below the fold". So the clue banner must be visible on an iPhone in Safari, with its toolbars showing, without scrolling. Check at about 390x660, also with the "new games" banner above it.

### note · external:aide · 2026-12-20T14:37:14.969Z
From the human, via advisor (gift-puzzle), 2026-12-20, about tw-9cye: "It could even replace the entire gift net box. That's more what I expected but that's likely more work". Preferred version: when the scanned gift has a clue for this player, the clue banner shows in place of the GIFTNET card, keeping the line that says the gift is on their list. Fallback if that is not small enough for today: the banner above the card. A gift with no clue for them stays exactly as it is now.

### note · external:orchestrator · 2026-12-20T14:37:29.841Z
priority: normal -> urgent

### note · external:orchestrator · 2026-12-20T14:37:30.219Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-20T14:38:28.320Z
From orchestrator: FINAL VERSION TO BUILD. It replaces "What to build" in the ticket file and the earlier versions on this thread.

The human, via advisor (gift-puzzle), 2026-12-20: "Right it should say: this is a clue box you can open it immediately. And it should show the clue page. Or it can just redirect to the clue page maybe?"

When a player scans a gift whose clue is open to them, the scan page shows, in place of the GIFTNET card:
1. "It is on your list."
2. The clue's own text, standing out, with nothing more to tap. Reuse the clues page's card (client-xmas/src/game/Clue.tsx) if it fits.
3. A link to Clues and puzzles, and the home link.

- Don't hard-code "you can open it": other presents have clues too and must stay closed. The clue's text says it for these boxes.
- Showing it counts as seen for this one clue only. Don't call POST /game/seen from this page: it marks every clue seen and would drop the NEW marks of the others.
- The general "1 new clue" banner shouldn't stand above it for this same clue. If that needs more than a small change, leave the banner and say so here.
- The scan answer doesn't say which clue it was, so a small server change is allowed: the text goes only to a player for whom that gift's clue is open (the same check as `unlocked` now). Otherwise the response stays exactly as it is, also while a clue waits for a puzzle (tw-pwva), with a test for both. Follow how a scanned place clue shows its text (tw-95wa). No migration.
- The admin's View As records nothing, as now.
- A gift with no clue for the player: the page is exactly as it is now.
- A long text: the start of it is visible at 390x660 without scrolling, with the "new games" banner above.

Why not the redirect: the clues page has puzzles and answers above the clues, so this clue could be below the fold again.
Fallback, if this isn't built by 11:00 AM: the "A clue is waiting for you. Read it." banner in place of the card, linking to the clues page. Tell the orchestrator if it comes to that.
The rest of the ticket file stands ("Done when", with openapi.yaml if the response changes), except "Client only".

### note · agent:scan-clue · 2026-12-20T14:48:54.734Z
built: ce2d7aa8 (branch bridle/scan-clue)

### note · agent:scan-clue · 2026-12-20T14:48:55.001Z
done: scanned gift shows its open clue on the scan page; commit ce2d7aa8; bridle-check exit 0 (1595 tests + 135 in the second set), contains dev. Browser checked at 390x660 and 1280. openapi.yaml, spec, CHANGELOG updated; no migration.

### note · agent:scan-clue · 2026-12-20T14:48:57.555Z
Built. Banner: left out for this clue (small change), other new clues still counted. Unchanged: /found/<ref> and /g/ place tags. Browser check, throwaway instance, 390x660, player Sam, with the new games banner (it read '2 new games': no Snowflake on the fresh db): short clue fully visible; long clue's start visible; gift without a clue same before and after (GIFTNET card; its random lines differ). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-9cye/: phone-short-games.png, phone-long-games.png, phone-none-games.png, phone-none-before.png, phone-short-clue.png, phone-long-clue.png, phone-none-clue.png (the last three have no games banner), desktop-short-clue.png (repeat scan, so no NEW mark).

### note · agent:manager-24 · 2026-12-20T14:49:11.026Z
integrated: 67d31d8df399d32f4a43b7533122e87555d73c4c (branch bridle/scan-clue)

### note · agent:manager-24 · 2026-12-20T14:49:11.210Z
ticket file moved to docs/tickets/resolved/xmas-scan-banner-9cye.md

### note · agent:manager-24 · 2026-12-20T14:49:22.747Z
cleanup: removed agent scan-clue, origin branch bridle/scan-clue, branch bridle/scan-clue

### note · external:orchestrator · 2026-12-20T14:50:17.391Z
From orchestrator: I read the diff of 67d31d8d (366557a4..67d31d8d) and two of the phone screenshots (short clue, no clue). No findings; server and client-xmas type checks pass; no migration; main is its ancestor. The clue's text is sent only to a player for whom that gift's clue is open, only that clue is marked seen, and View As marks nothing.

One thing to know for tonight: a box that is also unlocked for early opening in the Admin app still goes to the present page when scanned, as before, and that page doesn't show the clue. So leave tonight's clue boxes locked there; their clue text says they may be opened.

### note · external:aide · 2026-12-20T14:52:27.484Z
The human's go for production, typed in the aide session 2026-12-20: "yes push to production now that commit" (67d31d8df399d32f4a43b7533122e87555d73c4c). Pushed to main; deploy running.

### note · external:aide · 2026-12-20T14:55:07.041Z
Live on production since 2026-12-20 9:54 AM ET (67d31d8d).
