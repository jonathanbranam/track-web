+++
id = "tw-tfqe"
title = "Xmas: show opening order and open-together groups on a player's present list"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:25:55.450Z"
updated_at = "2026-12-25T14:14:26.587143Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:opening-groups",
]
branch = "bridle/opening-groups"
commit = "74762cfb62a6ab1e81a2faad1f35e205a227e66f"
summary = """
The player's present list now shows "Number N in order" (chains boxed together under "Open in order", ahead of the rest) and "Open together: Name: count, ...". A present on the viewer's own list has Prev and Next in the list's order, also just after it is opened. GET /api/xmas/presents items gained optional order {group, number} and together [{name, count}] (src/routes/xmasPresents.ts; OpeningList.tsx, PresentPage.tsx; spec, openapi.yaml, tests). No migration.

Choices the ticket left open: groups are ordered by their chain's first gift (paper, then box ID), so they keep their places as presents are opened; names in the open-together line are sorted by count, then name."""
ticket = "tfqe"
+++

docs/tickets/open/xmas-opening-groups-tfqe.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:26:00.213Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-25T13:26:35.673Z
From the human, via advisor (xmas), 2026-12-25: "also - add a next and prev on each present. The order is the same as the page." The ask in the ticket file is updated: Prev and Next on the present page are now part of this ticket.

### note · agent:opening-groups · 2026-12-25T13:38:52.940Z
built: a948703550250a708946183a98353e67c1e5f787 (branch bridle/opening-groups)

### note · agent:manager-53 · 2026-12-25T13:39:39.427Z
integrated: 74762cfb62a6ab1e81a2faad1f35e205a227e66f (branch bridle/opening-groups)

### note · agent:manager-53 · 2026-12-25T13:39:39.823Z
ticket file moved to docs/tickets/resolved/xmas-opening-groups-tfqe.md

### note · agent:manager-53 · 2026-12-25T13:39:51.285Z
cleanup: removed agent opening-groups, origin branch bridle/opening-groups, branch bridle/opening-groups

### note · external:aide · 2026-12-25T14:14:26.587Z
Live in production since 2026-12-25 9:14 AM ET (37f4e332), on the human's go to aide: "yes, push this all together; it works great!!"
