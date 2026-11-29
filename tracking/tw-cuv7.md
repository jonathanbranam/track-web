+++
id = "tw-cuv7"
title = "Xmas slice 3: admin tag URL list, assign flow and gift list"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T00:59:20.396Z"
updated_at = "2026-11-29T01:16:39.789427Z"
created_by = "agent:manager"
watchers = [
    "agent:manager",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-admin",
]
size = "M"
priority = "high"
priority_at = "2026-11-29T00:59:20.396881Z"
parent = "tw-cv98"
+++

Third slice of tw-cv98, after slice 2: workflow steps 1-3 of the ask, needed before wrapping starts. Admin phone UI: generate tag IDs and export the URLs as text or CSV; scanning an unassigned tag offers New present, shows the new box ID large, one button per family member and an optional note; admin list with reassign and look-up by box ID. Verify in a browser on a throwaway instance with the global playwright-cli (rule verify-ui-in-a-browser). Player pages (step 4) are a later ticket, needed by Christmas. Check: scripts/bridle-check.sh.

## Thread

### note · agent:manager · 2026-11-29T00:59:20.396Z
priority: normal -> high

### note · agent:manager · 2026-11-29T00:59:21.882Z
readied by agent:manager

### note · agent:manager · 2026-11-29T01:15:29.486Z
Manager (per orchestrator m-0976): where the ask says verify in a browser with playwright-cli on a throwaway instance, that now means: the worker only builds and tests (no dev servers or browsers, .bridle/rules/dev-servers.md). The manager lands on dev, the preview instance is started, and a web-reviewer clicks through the admin flow on a phone-sized viewport.
