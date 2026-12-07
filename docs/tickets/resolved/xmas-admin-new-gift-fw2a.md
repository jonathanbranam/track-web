---
id: tw-fw2a
title: "Xmas admin New gift page: a typed tag is lost when the gift form below is saved"
kind: bug
created: 2026-12-07
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-ezdk]
resolved: 2026-12-07T01:30:06Z
---

## The ask

The human, 2026-12-06 ~8:10 PM ET via aide (verbatim): "i created a new present with a tag and it didn't keep the tag. I read the tag myself and typed it in the box. is that not an option?" and, asked whether they typed the tag in section 1 then saved the form in section 2: "Yes I did 1 and 2 because there is no indication that you cannot"

Cause: `client-xmas/src/admin/NewGiftPage.tsx` (from tw-ezdk) shows "1. Has a tag" (tag box + Open, which goes to `/g/<id>` and its New present) and "2. No tag yet" (the full `GiftForm`, always open) one above the other. Typing a tag in 1 and saving the form in 2 creates an untagged gift and silently drops the typed tag.

The ask (default chosen by the aide; the human can stop it):
- Merge sections 1 and 2 into **one gift form** with an optional **Tag** field at the top (tag ID or its `https://xmas.branam.us/g/` link, parsed with `parseTagInput`, 4-letter IDs as today).
- On Save: blank Tag -> create the untagged gift as today. Tag filled -> create the gift and link the tag (e.g. `createUntaggedGift` then `linkTag`, or a server call if cleaner), then open the gift's page showing the tag. Validate the tag first (unknown -> "No such tag"; already on another gift or a place clue -> say so and don't create) so nothing is created half-done.
- Import JSON stays below, unchanged.
- Check at phone size (390x844): with a tag -> the new gift has it; without -> untagged; bad tag -> error and no gift created.
