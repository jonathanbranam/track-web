+++
id = "tw-bwwd"
title = "Xmas: edit Rudy's taunts for both games over the admin API"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T16:18:17.239Z"
updated_at = "2026-12-18T16:28:06.327202Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:taunts-api",
]
ticket = "bwwd"
+++

docs/tickets/open/xmas-taunts-api-bwwd.md

## Thread

### note · external:aide · 2026-12-18T16:18:23.748Z
From the human, via aide, 2026-12-18 ~11:20 AM ET: "incoming request to update xmas site to support prompt setting over the API. This comes from me and I approve the work." This approves the build. No go for the production push has been given yet; aide is asking.

### note · external:aide · 2026-12-18T16:18:24.033Z
readied by external:aide

### note · external:aide · 2026-12-18T16:19:22.051Z
From the human, via aide, 2026-12-18: "confirm with me before going to production and the initial set of prompts should match what is there today." So: (1) no push to main until the human confirms after this lands; (2) now a requirement from the human, not only a suggestion: the initial taunts must match today's lines in both games.

### note · external:aide · 2026-12-18T16:20:25.097Z
From the human, via aide, 2026-12-18: "Skip this: Reloading the page keeps the same taunt." So drop the suggestion "Show the same chosen taunt when a player reloads the page" from the ask: a reload may show a different taunt from the same level's set. Don't build anything to keep it stable.
