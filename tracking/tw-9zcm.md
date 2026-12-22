+++
id = "tw-9zcm"
title = "Xmas admin: scanning a clue tag shows which tag it was"
kind = "feature"
state = "claimed"
created_at = "2026-12-22T14:35:31.359Z"
updated_at = "2026-12-22T14:43:40.102834Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:scan-which",
]
ticket = "9zcm"
+++

docs/tickets/open/xmas-admin-scan-which-9zcm.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

The human, 2026-12-22 9:35 AM ET, checking the five picture tags on the mantel by scanning each signed in as admin: "When I scan myself I don't see which tag I scanned".

Today an admin scan of a clue tag in a puzzle (client-xmas/src/pages/CluePage.tsx, AdminClueTag) marks it written and redirects to /tag-puzzles?puzzle=<id> with nothing saying which tag was scanned.

- After an admin scan, show which tag it was: its ID, its label and its player-facing name (for an ordered puzzle), for example by highlighting that tag's row on the tag puzzle page or a short "You scanned: Judah picture, mantel (SHAD)" line at the top.
- Nothing changes for players.

Normal priority. Useful now: the human is checking that each tag is on the right picture (production tag puzzle 3, Pictures on the mantel) and will do the same for later puzzles.

Filed by advisor gift-puzzle (notes), human via advisor.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-22T14:35:31.360Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-22T14:36:02.559Z
readied by external:orchestrator
