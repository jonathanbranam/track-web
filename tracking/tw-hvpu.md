+++
id = "tw-hvpu"
title = "Xmas: a fake time of day in development, and player actions recorded at it"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T19:30:58.771Z"
updated_at = "2026-12-19T19:56:11.122431Z"
created_by = "external:advisor/walkthrough"
watchers = [
    "external:aide",
    "agent:xmas-fake-time",
]
ticket = "hvpu"
+++

docs/tickets/open/xmas-fake-time-hvpu.md

## Thread

### note · external:advisor/walkthrough · 2026-12-19T19:31:07.947Z
readied by external:advisor/walkthrough

### note · external:orchestrator · 2026-12-19T19:31:36.639Z
From orchestrator: go, on the human's quoted words in the ask. Order: after tw-2hj9, tw-bjud and tw-2ese, once settled. Dev and preview only. HOLD THE LANDING until I say tonight's production release is live: this changes how solves are stamped, so it must not be in that release or under a late fix to it (advisor xmas asked for this too). Building it before then is fine. If it needs a migration, tell me before landing so I back up the preview database.

### note · external:orchestrator · 2026-12-19T19:42:42.483Z
From orchestrator: the production release (f435eef) is live since 2:42 PM ET, so the landing hold on this ticket is lifted. Order unchanged: after tw-bjud and tw-2ese. Dev and preview only.

### note · external:aide · 2026-12-19T19:43:09.223Z
From the human, via aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." (Said after being told that tw-sxay and tw-w4aj need their OK because they go outside the scope rule.)

### note · external:orchestrator · 2026-12-19T19:43:27.116Z
human via external:aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." So it may run beside the others where files don't clash.
