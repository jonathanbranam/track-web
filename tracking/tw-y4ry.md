+++
id = "tw-y4ry"
title = "Xmas morning: mark presents opened in one tap, or by box ID, with undo"
kind = "feature"
state = "pending"
created_at = "2026-12-25T16:04:30.427Z"
updated_at = "2026-12-25T16:06:40.147521Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:advisor/gift-puzzle@vesta"]
priority = "urgent"
priority_at = "2026-12-25T16:06:40.147521Z"
+++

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
