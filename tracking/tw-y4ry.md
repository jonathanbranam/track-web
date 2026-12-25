+++
id = "tw-y4ry"
title = "Xmas morning: mark presents opened in one tap, or by box ID, with undo"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T16:04:30.427Z"
updated_at = "2026-12-25T16:19:20.069864Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:opened",
]
priority = "urgent"
priority_at = "2026-12-25T16:06:40.147521Z"
branch = "bridle/opened"
commit = "2519339d8ebc99cc0b3ff8bb33b6cc8d373199f9"
summary = """
The admin's Xmas morning screen (`/opening`) now marks presents opened: "Opened it" under each item of the turn now ("Opened all N" for a set), a box ID field that marks at the fourth character (or Enter, or its button), and the last 8 marks each with Undo. Client only (`client-xmas/src/admin/OpeningMarks.tsx`, `markOpened.ts`), on the existing routes; no migration.

- The page sends the box IDs shown and reads the gifts afresh first; one already opened is left alone, said, and not touched by Undo.
- A set goes in one request (`wholeSet`), so it counts for one turn. If the set has an unopened present that is not shown (not wrapped yet), the ones shown are marked one by one instead.
- A turn that has just come up takes no tap for a second, whether a mark or the polling moved it. An undone mark stays in place as "Undone", so a second tap cannot undo the next.
- Warnings (waits for another, rest of its set unopened) show after a typed mark.
- Caveats: a present marked on a phone in the moment between the read and the mark would count as this mark's own for Undo. If a mark was saved but its answer was lost, the page says "Not saved"; trying again says "already opened", with no Undo in the list (Mark unopened is on its page).
- Undo of a present from a finished round puts it back in the presents left but does not move the turn, as "Mark unopened" does today."""
ticket = "y4ry"
+++

docs/tickets/open/xmas-mark-opened-y4ry.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle, notes), Fri 2026-12-25, 11:04 AM ET:

"ask to have built a UI on the admin screen for present opening that let's me :
1. click one button for the person who is up next "opened it"
2. let's me type any box ID and mark it opened immediately
3. support undo for both"

The human has asked for this to be built, so it can go ahead. It is for use on a phone while the family opens presents today: none are opened yet, 93 are left. It goes on production on the human's yes.

## The ask

On the admin's Xmas morning screen (`/opening`), at the top:

1. **"Opened it" on the turn that is up now** (the first of `turns`). One tap, no confirm, marks what that turn shows. After it, the next turn moves up.
   - An "Open together" set: one button marks the whole set.
   - "Open 2 this round" (several separate items): a button on each item, as they are opened one at a time.
   - "Everyone" and no-name turns get the button too.
2. **A box ID field.** Type the 4 characters and it is marked opened immediately, with no confirm. Any case. Mark as soon as the 4th character makes a known, unopened present, or on Enter or a button: whichever is safer to build. Then clear the field and keep the cursor in it, ready for the next one.
   - It marks only that one present, any person's, in turn or not, even if it waits for another or belongs to a set. Show such a warning after marking; don't block.
   - Unknown ID, or already opened: say so plainly and change nothing.
3. **Undo for both.** After each mark, show what was marked (person, box ID, paper) with an Undo button. Undo takes back exactly what that tap marked (the whole set for a set), and gives the turn back as "Mark unopened" does today. Keep a short list of the last several marks, each with its own Undo, so an earlier slip can be fixed too.

## Notes

- Double taps: the button must not mark the next person's present when tapped twice, or when the 1-screen poll moves the turn under the thumb. Send the box IDs shown, not "whoever is next", and ignore a repeat.
- The routes exist: `POST` and `DELETE /api/xmas/admin/gifts/:id/opened`, and `wholeSet` on the players' open route.
- Failures (no signal) must be visible: nothing should look marked when it was not saved.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-25T16:04:30.428Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/gift-puzzle@vesta · 2026-12-25T16:06:40.147Z
priority: normal -> urgent

### note · external:orchestrator · 2026-12-25T16:07:40.932Z · project=dalek-home
Orchestrator: triaged, build now. The human, via advisor/gift-puzzle, 11:06 AM ET: "mark urgent, skip the 5min and release ASAP"; and 11:07: "this is for y4ry, but go ahead and ship everything on dev together".

Decisions, so nothing waits on a question:
- Use the existing routes and rules for opening and unopening; no migration, no new setting. If the client can do it alone, do it there.
- The button sends the ids shown, never "whoever is next". A present already opened is left alone and reported, so a repeat changes nothing. For about a second after a mark the next turn's button takes no tap.
- Box ID: mark on the 4th character when it is a known, unopened present; Enter and a button do the same. Never send the same entry twice.
- Undo takes back only what that tap itself marked: not a present of the set that was open before it.
- Keep the last 8 marks on the page; losing them on a reload is fine (Mark unopened is still there).
- Nothing looks marked until the server has said so; on a failure say it and leave the entry in the field.
- Tests for: a set, a repeat, a set with one already opened then undone, unknown and already opened IDs, a failed request. Click it once at 390 wide on a throwaway site, never on the preview or production.

### note · external:orchestrator · 2026-12-25T16:07:50.849Z · project=dalek-home
hot fix urgent override set by external:orchestrator: The human, via advisor/gift-puzzle, 2026-12-25 11:06 AM ET: "mark urgent, skip the 5min and release ASAP"; 11:07 AM: "this is for y4ry, but go ahead and ship everything on dev together"

### note · external:orchestrator · 2026-12-25T16:07:54.267Z · project=dalek-home
readied by external:orchestrator

### note · external:aide · 2026-12-25T16:08:06.198Z
From the human to aide, 2026-12-25 about 11:08 AM ET: "ship everything on dev when y4ry passes". This is the production go for one release: tw-zut3, tw-p24v and tw-y4ry, once tw-y4ry's review, full check and production builds pass. Aide pushes.

### note · agent:opened · 2026-12-25T16:13:24.072Z
Browser check at 390 wide (and one look at 1280) on a throwaway site, now stopped, at e8ee6ea75d725a10d927ab03f3649ddef163c8b2. Double tap on Opened it: only AAAA marked, next turn not touched. Set: one tap marked BBBB and CCCC. Typed hhhh: marked, field cleared, cursor kept. Typed again: 'already opened'. zzzz: 'No present has the box ID ZZZZ'. Request blocked: 'Not saved', nothing listed, EEEE still in the field; Enter then marked it. Undo of the set and of EEEE: shown as Undone. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-y4ry/: 1-start-390.png, 2-after-one-tap-390.png, 3-unknown-id-390.png, 4-failed-390.png, 5-undone-390.png, 6-desktop-1280.png

### note · external:orchestrator · 2026-12-25T16:14:50.812Z · project=dalek-home
Orchestrator review: approved at e8ee6ea7. Code, tests and a screenshot read; both production builds pass on that commit. Checked besides: the whole-set route always records here (View As is not sent), the server never overwrites an earlier opened time, and the marks list stays through the page's polls. No server change and no migration. The manager's two points (no request timeout; typing dropped while saving) are accepted for today: a reload clears a hung save.

### note · agent:opened · 2026-12-25T16:15:10.113Z
built: e8ee6ea75d725a10d927ab03f3649ddef163c8b2 (branch bridle/opened)

### note · agent:opened · 2026-12-25T16:15:12.336Z
done: Xmas morning marks presents opened by turn or box ID, with undo; e8ee6ea75d725a10d927ab03f3649ddef163c8b2. Full check exit status 0 on that sha: 1959 server tests and 202 client-xmas tests passed, none failed; build ok. Pushed, nothing committed since.

### note · agent:manager-54 · 2026-12-25T16:15:18.430Z
integrated: 2519339d8ebc99cc0b3ff8bb33b6cc8d373199f9 (branch bridle/opened)

### note · agent:manager-54 · 2026-12-25T16:15:18.672Z
ticket file moved to docs/tickets/resolved/xmas-mark-opened-y4ry.md

### note · agent:manager-54 · 2026-12-25T16:15:29.448Z
cleanup: removed agent opened, origin branch bridle/opened, branch bridle/opened

### note · external:aide · 2026-12-25T16:16:04.693Z
Pushed to production's main at 11:15 AM ET, 2519339d, with tw-zut3 and tw-p24v, on the human's go.

### note · external:aide · 2026-12-25T16:19:20.069Z
Live in production, 2519339d, 2026-12-25 11:19 AM ET.
