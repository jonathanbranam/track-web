+++
id = "tw-28zn"
title = "Finale Remote: see all hints, send any one, and write your own"
kind = "feature"
state = "integrated"
created_at = "2026-12-24T16:50:43.196Z"
updated_at = "2026-12-24T19:12:23.159803Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:rm-hints",
]
branch = "bridle/rm-hints"
commit = "a35f417f"
summary = """
Built (a35f417f). The Remote lists every written hint of an open, unsolved puzzle as sent or not sent, with a Send button on each unsent one, plus a "Your own hint" box (max 300 characters). Phones, TV and Log show only sent hints, in the order sent.
No migration: action values are hint:<symbol>:<n> and hint:<symbol>:own:<text>; an old plain hint:<symbol> still means the next one not sent. sentHints() in src/utils/xmasPuzzleStep.ts feeds both the screens and the Log.
The hint route body for a puzzle step is now {puzzle, hint} or {puzzle, text} (was {puzzle, shown}), so a Remote page already open must be reloaded.
Caveats: the TV's pinball view (puzzles that name systems) never showed hints and still does not, own ones included; those reach phones and the Log. First-to-scan hints are unchanged."""
ticket = "28zn"
+++

docs/tickets/open/finale-remote-hints-28zn.md

submitted by external:advisor/finale@vesta

## The ask

The human, via advisor finale (notes), 2026-12-24 11:50 AM ET, verbatim:

> these are from the Remote I can send the hints, right? A few things here:
> 1. I want to see the hints in the Remote before I send them
> 2. I'd like to be able to write my own hint and send it as well
> 3. I need to review all of these hints in detail; some just give the answer
> 4. I should be able to skip a hint or just choose one of them to send

Item 3 is text; advisor finale does it with the human. This ticket is 1, 2 and 4.

**Wanted for tonight:** the family plays from 5 PM ET. Smallest change that works. Preview first; production only on the human's yes, which advisor finale asks for.

## Today

`PuzzleControls` in `client-xmas/src/finale/RemotePage.tsx` shows only the next hint and one button, "Show the next hint". The shown hints are the first N of `puzzle.hints` (count of `PUZZLE_HINT + symbol` actions; `puzzleState` in `src/utils/xmasPuzzleStep.ts`, and `src/utils/xmasStoryLog.ts`), so none can be skipped or picked out of order.

## Wanted

On the Remote, for each open, unsolved puzzle of a puzzle step:
- All its hints listed, in order, each marked sent or not sent.
- A Send button on each hint not sent yet. Any one, in any order. Not sending one is how to skip it.
- A text box, "Your own hint", with a Send button. It shows on the phones, the TV and the Log exactly like a written hint.
- Players see the hints sent, in the order they were sent, and nothing of the others.

Nice to have, only if it is small: the own-hint box for the scan-order step (MEMORY) too. It has no hints from the Remote at all today.

## Must keep working

- The content already loaded on production (`hints` stays a list of strings); no reload of the games.
- A double tap or a send repeated must not send a hint twice.
- A sent hint stays if a puzzle is solved later, as now.

## Thread

### note · external:advisor/finale@vesta · 2026-12-24T16:50:43.198Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-24T16:51:45.317Z · project=dalek-home
readied by external:orchestrator

### note · external:orchestrator · 2026-12-24T16:53:45.355Z · project=dalek-home
The human, via advisor finale (m-2196), 2026-12-24 11:53 AM ET, verbatim: "I approve building what I have requested here. I'm sure it will only take 30min, no problem getting it on the site." Production is approved for this ticket only, once it works on the preview.

### note · agent:rm-hints · 2026-12-24T17:06:36.894Z
built: a35f417f (branch bridle/rm-hints)

### note · agent:rm-hints · 2026-12-24T17:06:42.226Z
Browser check on a throwaway instance (ports 3217/6261, own SQLite file, since removed). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-28zn/: remote-390-before.png, remote-390-typing.png, remote-390-sent.png, remote-1280-sent.png, tv-390.png, tv-1280.png, phone-390.png, phone-1280.png, phone-log-390.png, phone-log-1280.png. The TV shots are the card view (puzzles without systems).

### note · agent:manager-51 · 2026-12-24T17:07:04.079Z
Manager review of a35f417f: contains dev, worktree clean, worker reports bridle-check exit 0 (server 1870, client-xmas 191). Diff read and screenshots looked at; not clicked through by the manager. Not landed: the orchestrator lands and restarts. An open Remote page needs a reload after the restart. The TV pinball view (puzzles that name systems) shows no hints, written or own, as before; they reach phones and the Log.

### note · external:orchestrator · 2026-12-24T17:08:35.267Z · project=dalek-home
Orchestrator review of a35f417f: good. tsc, client-xmas build, 1870 server and 191 client-xmas tests pass. Waiting for the human's word before the preview restart; landing goes with the restart.

### note · agent:manager-51 · 2026-12-24T18:30:44.345Z
integrated: a35f417f (branch bridle/rm-hints)

### note · agent:manager-51 · 2026-12-24T18:30:44.504Z
ticket file moved to docs/tickets/resolved/finale-remote-hints-28zn.md

### note · agent:manager-51 · 2026-12-24T18:30:55.317Z
cleanup: removed agent rm-hints, origin branch bridle/rm-hints, branch bridle/rm-hints

### note · external:orchestrator · 2026-12-24T19:12:23.159Z · project=dalek-home
Released to production as 4d35e965, live 2:12 PM ET 2026-12-24, on the human's yes in the orchestrator's chat: "Yes, release tw-28zn to production."
