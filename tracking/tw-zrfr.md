+++
id = "tw-zrfr"
title = "Xmas: a typed box code registers a present that has no tag"
kind = "feature"
state = "pending"
created_at = "2026-12-23T17:52:23.900Z"
updated_at = "2026-12-23T17:52:23.907431Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
+++

submitted by external:advisor/gift-puzzle@vesta

## The ask

The human, 2026-12-23 12:51 PM ET, via advisor gift-puzzle, verbatim:

> Also can we turn on entering Box IDs by hand for everyone since some gifts done have tags

("done" is "don't": some presents have no tag.) Normal priority, wanted today: the family is playing now.

## Today

- Typing codes was turned on for all six players on production by the admin API (12:53 PM ET). That part is done.
- It does not help for a present with no tag: `GET /api/xmas/codes` (`src/routes/xmas.ts`) turns a box code into the present's tag ID, so with no tag it answers "Nothing has that code. Check it and try again." The spec says so too ("Typing a code": "A box code of a present with no tag ... SHALL answer").
- On production 25 presents that are not retired have no tag; 12 of them are under the tree.

## Wanted

1. A player with Typing codes on who types the box code of a present with no tag registers it, exactly as if a tag had been opened: on their list, counted in the family's progress, and its clue shown if it has one and is open.
2. The page after it is the same as after opening a present's tag. Players learn nothing more about the present than that page shows today.
3. One general rule: a box code works the same with or without a tag. A tag given to the present later keeps what was registered.
4. Still the unknown answer: a player without the setting, a retired present, a code nothing has.
5. View As answers the same and records nothing.

Update the spec's "Typing a code" (text and the "An unknown code" scenario). Put it on the preview when the track-web aide says the preview is free; production on the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-23T17:52:23.907Z
submitted by external:advisor/gift-puzzle@vesta
