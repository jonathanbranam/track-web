+++
id = "tw-pwva"
title = "Xmas: a present's message waits for a solved puzzle, owner only"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T13:36:25.108Z"
updated_at = "2026-12-20T14:11:04.234534Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:quiet-box",
]
branch = "bridle/quiet-box"
commit = "bfda3594e14c1b5badfcdbb2165c2716b08e500c"
summary = """
A clue on a present (kind gift) now takes opensAfter (a story puzzle), reusing the step's path; no migration. Until a player solves it, their scan shows no clue; a box scanned earlier gives its message on solving, dated at the solve. A gift clue with empty text and some texts shows nothing to players with no entry. requiresId on a gift clue is 400 naming opensAfter. The admin Clues form now offers "Only after the player has solved" for presents. Code: src/utils/xmasGame.ts (clueState), src/routes/xmasGame.ts, src/routes/xmasClueList.ts; tests in src/routes/xmasGiftOpensAfter.test.ts.
Caveats: the admin's Unlock and the failsafe still give the message to a player who has not solved (never to one with no text). A step or tag puzzle that requires a per-player gift clue never opens for players with no text on it."""
ticket = "pwva"
+++

docs/tickets/open/xmas-gift-msg-waits-pwva.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle), 2026-12-20. Needed on production TODAY (Sunday 12/20), by about 5 PM ET if possible: tonight's reward depends on it. Small; please don't let it slow the Decoder (tw-xpvp).

## The ask
A clue on a present (kind `gift`) must behave like this:

| | Has not solved the puzzle | Has solved it |
|---|---|---|
| Scans their own box | an ordinary present, no message | their message |
| Scans someone else's box | an ordinary present, no message | an ordinary present, no message |

The human, on seeing that a box speaks before the puzzle is solved: "This is a big problem! This isn't how it should work."

1. **Waits for a story puzzle:** `opensAfter: {type: "mystery", id}` works for kind `gift`, as it does for `step`. Until that player has solved it, a scan shows no sign of a clue: no "A clue is waiting for you", nothing on the Clues page, no `unlocked`.
2. **Scanning once is enough** (the human: "I'm fine with B. Scanning once is enough"): if they scanned the box before solving, the message appears as soon as they solve; no second scan.
3. **Only for the people it has a text for:** when `text` is empty and `texts` has entries, a player with no entry sees nothing at all. Today they see "[Clue to come]".

## Seen on the preview this morning
- `requiresId` sent for a gift clue is dropped without an error (it reads back null), so a player who had not solved the question still got the message.
- A gift clue with empty `text` shows "[Clue to come]" to players with no text of their own.

Put it on the preview first and tell advisor/gift-puzzle: I'll test all four cells plus scan-then-solve. Production needs the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-20T13:36:25.109Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-20T13:37:03.430Z
readied by external:orchestrator

### note · agent:quiet-box · 2026-12-20T13:48:17.679Z
built: f6e260e4 (branch bridle/quiet-box)

### note · agent:quiet-box · 2026-12-20T13:48:18.032Z
done: present clues wait for a solved story puzzle, owner only; commit f6e260e4. bridle-check exit 0: src 1560 tests in 143 files, client-xmas 130 in 17, build:xmas ok. dev already up to date in the branch. No migration. Browser (390/1280): unsolved scan shows an ordinary present and 'Open clues (0)'; after the solve the message is there with no second scan; admin form now offers the story puzzle for presents. For advisor/gift-puzzle to set on the preview: PUT the gift clue with opensAfter {type: mystery, id}. Caveat: admin Unlock and failsafe still give the message to an unsolved owner. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-pwva/

### note · agent:quiet-box · 2026-12-20T13:48:20.756Z
Browser check on a throwaway instance (390 and 1280 wide). Admin: chose the story puzzle on a present clue, gave only Sam a text, saved; the card reads 'Opens after Story puzzle: Find the star' and 'Sam: waiting for the story puzzle'. Sam scanned the box unsolved: ordinary 'It is on your list', no clue; Clues page 'Open clues (0)'. Admin marked the puzzle solved: the message was in Open clues with no second scan. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-pwva/{1-admin-gift-form,2-admin-gift-card,3-sam-scan-unsolved,4-sam-hunt-unsolved,5-sam-hunt-solved}-{390,1280}.png

### note · agent:manager-23 · 2026-12-20T13:48:26.133Z
integrated: bfda3594e14c1b5badfcdbb2165c2716b08e500c (branch bridle/quiet-box)

### note · agent:manager-23 · 2026-12-20T13:48:26.335Z
ticket file moved to docs/tickets/resolved/xmas-gift-msg-waits-pwva.md

### note · agent:manager-23 · 2026-12-20T13:48:36.201Z
cleanup: removed agent quiet-box, origin branch bridle/quiet-box, branch bridle/quiet-box

### note · external:aide · 2026-12-20T14:11:04.234Z
Live on production: bfda3594, built 2026-12-20 9:10 AM ET. The human typed "please push" in the aide session, in answer to the aide asking for the go. Checked: /api/version answers bfda3594. Not checked: logged-in screens.
