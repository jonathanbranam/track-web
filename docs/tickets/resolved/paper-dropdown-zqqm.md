---
id: tw-zqqm
title: "Xmas admin: wrapping paper is a dropdown first, with a + button to type a new one"
kind: fix
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T21:45:53Z
---

## The ask

The human, 2026-12-05 via aide: "Can we make a change to the papers? I'd like just the dropdown to be the default thing, and then there would be a button, like a plus button, to add, which would then reveal the text input. It's kind of weird and confusing the way it looks right now. The dropdown should still be, I guess: is it populated by a distinct call over the existing things? That would still be good to keep."

Today `client-xmas/src/admin/PaperField.tsx` shows the "Papers used before" select AND a free-text input together, always. It is used in three places: GiftForm (gift edit), PickGift (tag-first linking) and TagPanel.

Change PaperField so:
- By default only the dropdown shows (still populated from `adminApi.papers()`, the distinct papers already on gifts; keep that).
- Beside it, a "+" button (accessible name like "Add a new paper"). Pressing it reveals the text input (focused) to type a new paper; a way to cancel back to the dropdown is fine.
- If there are no papers yet (empty list) or the list fails to load, show the text input directly, so a paper can always be entered.
- If the gift's current paper is not in the list (e.g. typed earlier), show it so the value isn't lost.
- Works at iPhone width (390px) in all three places. Check it in a browser on a throwaway instance (rule dev-servers).
