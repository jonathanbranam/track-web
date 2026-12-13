---
id: tw-hf9e
title: "Xmas admin: \"Not under the tree\" choice in the Gifts list status filter"
kind: feature
created: 2026-12-13
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-13T12:14:27Z
---

## The ask

Add a "Not under the tree" choice to the status filter dropdown on the xmas admin Gifts list
(`client-xmas/src/admin/GiftListPage.tsx`, `filterByStatus`/`statusParam` in `logic.ts`). It shows
every gift whose status is anything but `under_tree`. It is a filter choice, not a new gift status:
`XMAS_STATUSES` and the database stay as they are.

Reading (orchestrator, 2026-12-13, from manager-1's recommendation): the statuses run in order from
Not purchased to Under the tree, and the human said "for viewing presents", so this is a way to see
the gifts still to be put out. The human can say otherwise on this thread.

Check: a unit test for the filter in `logic.test.ts`; the choice survives a reload (it is in the URL
like the other filters); the manager looks at the list at phone and desktop widths.

The human, 2026-12-13 via aide: "for viewing presents, I need a \"not under the tree\" option in the status dropdown"

Separate from the "opening mode" work the human is designing with the advisor.
