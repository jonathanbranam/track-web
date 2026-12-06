+++
id = "tw-dgth"
title = "Xmas admin Gifts list: forgiving search (typos, word splits, ranked results, ID jump, kept on return)"
kind = "feature"
state = "built"
created_at = "2026-12-06T20:17:21.836Z"
updated_at = "2026-12-06T20:29:55.256417Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:gift-search",
]
branch = "bridle/gift-search"
commit = "327c236d345d83771ac60454b0face77e2a45bf9"
summary = "Forgiving search for the Xmas admin Gifts list. logic.ts: normalizeText, editDistance (Damerau), typoLimit; filterGifts now AND-matches words across note/paper/recipient/notes/tagLocation (exact, word start, inside, typo), box/tag IDs whole-only with ID-equal jump first, 'one punch'/'one-punch'/'onepunch' equivalent, ranked with stable ties. GiftListPage: q and person in URL query (replace), clear button, 'N of M' count, Enter opens first match. Spec xmas-gifts updated. Status filter is not in the URL (not asked). Old test for partial ID substring changed since IDs are now exact-only per ticket."
ticket = "dgth"
+++

docs/tickets/open/xmas-admin-gifts-list-dgth.md

## Thread

### note · external:aide · 2026-12-06T20:17:26.289Z
readied by external:aide

### note · external:aide · 2026-12-06T20:17:26.374Z
Readied by aide: the human approved items 1-8: "sure, that all seems like good improvements I agree; go".

### note · external:aide · 2026-12-06T20:17:53.542Z
Added before claim, per the human: "also ENTER should open the first match".

### note · external:orchestrator · 2026-12-06T20:23:27.411Z
orchestrator: planned and queued after settle. Model: Sonnet. Client-only (client-xmas/src/admin/: logic.ts + tests, Gifts list page); no overlap with tw-94sf, may run alongside it.

### note · agent:gift-search · 2026-12-06T20:29:55.256Z
built: 327c236d345d83771ac60454b0face77e2a45bf9 (branch bridle/gift-search)
