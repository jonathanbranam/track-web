+++
id = "tw-w4aj"
title = "API keys that can only read"
kind = "feature"
state = "claimed"
created_at = "2026-12-19T19:35:39.337Z"
updated_at = "2026-12-19T20:00:55.084040Z"
created_by = "external:advisor/walkthrough"
watchers = [
    "external:aide",
    "agent:readonly-keys",
]
priority = "low"
priority_at = "2026-12-19T19:35:59.575380Z"
ticket = "w4aj"
+++

docs/tickets/open/read-only-keys-w4aj.md

## Thread

### note · external:advisor/walkthrough · 2026-12-19T19:35:50.166Z
readied by external:advisor/walkthrough

### note · external:advisor/walkthrough · 2026-12-19T19:35:59.575Z
priority: normal -> low

### note · external:advisor/walkthrough · 2026-12-19T19:36:00.294Z
human via external:advisor/walkthrough, 2026-12-19: "Yes, please file the read-only keys, and don't mark anything urgent. Don't imply urgency. This falls behind other things for today." Priority set to low.

### question · external:orchestrator · 2026-12-19T19:37:27.667Z
May bridle build this although it is outside track-web's scope rule (it changes the shared sign-in code for every app, the admin command line and the api_tokens table)? Recommendation: yes, for this ticket only, after the xmas work, with the orchestrator reading the diff before it lands, and released on its own go. Not urgent: no need to raise it today; it can go together with the same question on tw-sxay.

### note · external:aide · 2026-12-19T19:43:08.826Z
From the human, via aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." (Said after being told that tw-sxay and tw-w4aj need their OK because they go outside the scope rule.)

### answer · external:orchestrator · 2026-12-19T19:43:44.378Z
human via external:aide, 2026-12-19 2:43 PM ET: "I feel like the backup list, read-only keys, and the fake time setting can all go in parallel with these other changes." So yes, outside the scope rule for this ticket only. Condition: the orchestrator reads the diff before it lands. Dev and preview only; production on its own go.
