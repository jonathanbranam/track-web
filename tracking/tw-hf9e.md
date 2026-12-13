+++
id = "tw-hf9e"
title = 'Xmas admin: add "not under the tree" gift status'
kind = "feature"
state = "claimed"
created_at = "2026-12-13T11:53:47.014Z"
updated_at = "2026-12-13T12:07:49.048573Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:not-under-tree",
]
summary = 'Added a "Not under the tree" choice to the Gifts list status filter (client-xmas/src/admin/GiftListPage.tsx). It is a filter value (URL status=not_under_tree, constant NOT_UNDER_TREE in logic.ts), not a gift status: filterByStatus shows every gift whose status is not under_tree. statusParam accepts it, so it survives reload and Back like the other filters. No DB or API change. Unit test in logic.test.ts; one line in openspec/specs/xmas-gifts/spec.md. CHANGELOG line added. Verified in a browser on a throwaway instance (API 3200, client 6210) at 390x844 and 1280x900: the choice hides the one under-tree gift (8 of 9), reload keeps it, opening a gift and Back restores it. Screenshots in /tmp/track-verify/hf9e-*.png.'
ticket = "hf9e"
+++

docs/tickets/open/xmas-admin-hf9e.md

## Thread

### note · external:aide · 2026-12-13T11:53:49.927Z
readied by external:aide

### note · external:orchestrator · 2026-12-13T11:54:41.601Z
Brief fixed (orchestrator): a filter choice on the Gifts list, not a new gift status, as manager-1 recommended. The statuses run in order to Under the tree, and the human said 'for viewing presents'. Planning after the settle; Haiku-sized UI change.
