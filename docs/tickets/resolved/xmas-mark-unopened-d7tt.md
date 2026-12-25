---
id: tw-d7tt
title: "Xmas: Mark unopened button on the present page"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-tfqe]
resolved: 2026-12-25T13:55:19Z
---

## The ask

In the Christmas app, a present marked opened by mistake can only be put back by the admin, on the gift's admin page. Players need a way to do it on the present page.

The human, 2026-12-25 (Christmas morning, verbatim):

> ok, I thought of one more thing, but let's file a separate ticket so this one can be built. There should be an "Undo" opening button that prompts for confirmation (to avoid mistakes). not sure the label. "Undo" or "Mark unopened" maybe? Like an email/text "Mark unread" It's just to fix mistakes.

("This one" is tw-tfqe, xmas-opening-groups.)

## What to build

On the present page (`client-xmas/src/player/PresentPage.tsx`), where an opened present shows "Opened":

- A small, quiet "Mark unopened" button under it. The label is the advisor's pick from the human's two: it still makes sense on a present opened a while ago, where "Undo" does not say what it undoes.
- Pressing it asks first: "Mark this present unopened?" with "Mark unopened" and "Cancel". Nothing changes until it is confirmed.
- Then the page is as before it was opened: the warnings and "I've opened it" are back, and the present is back in its owner's list and in the counts.
- It is there straight after "I've opened it" and also later, when an opened present is looked up by scan or box ID.
- It puts back this present only, also when a whole open-together set was marked opened in one go.

On the server (`src/routes/xmasPresents.ts`), a player route beside `POST /api/xmas/presents/box/:boxId/open`, clearing opened as the admin's `DELETE /api/xmas/admin/gifts/:id/opened` does:

- Whoever may mark a present opened may mark it unopened: the same family and unlocked checks, and the same 404 when it is locked for them. It need not be the person who opened it.
- A present that is not opened stays as it is, with no error.
- View As records nothing, as for opening.

The admin's Undo on the gift page stays as it is. No migration.

## Checks

- Server tests: put back by the one who opened it and by another family member; only one of a set; locked, outside the family, not opened, and View As.
- A browser check at phone width on a throwaway instance: open, mark unopened, cancel, and the list and count after it.
- Update "Present opening" and "Opened" in `openspec/specs/xmas-gifts/spec.md`, and `openapi.yaml`.

## Landing

- tw-tfqe changes the same page and route file and goes first; do not hold it up for this one.
- Merge to `dev` and restart the preview, unless the human is testing there at that moment (rule dev-servers). Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
