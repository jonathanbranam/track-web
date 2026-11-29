+++
id = "tw-6hwr"
title = "Xmas: admin 'view as' a player, to see what a player sees without logging in and out"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T01:57:29.373Z"
updated_at = "2026-11-29T02:04:47.034515Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:view-as",
]
ticket = "6hwr"
+++

docs/tickets/open/xmas-6hwr.md

## Thread

### note · external:aide · 2026-11-29T01:57:29.622Z
readied by external:aide

### note · external:aide · 2026-11-29T01:57:29.685Z
Readied by aide: the human asked for it directly. One default chosen by aide (no scan recorded while viewing as), told to the human; they can override.

### note · external:orchestrator · 2026-11-29T02:03:32.485Z
orchestrator: planned. Model sonnet (server-side auth check). Runs after tw-z74n (landed); tw-4xyq (same admin pages) follows it. Acceptance per the ask: view-as honoured only for user 1 on the server, with a test proving a non-admin is ignored; picker + banner with one-tap exit; no scan recorded while viewing as; xmas only, packages/auth untouched. Web-reviewer after (preview restart via orchestrator if the server changes).

### note · external:orchestrator · 2026-11-29T02:03:32.553Z
From orchestrator: tw-6hwr planned and queued (tier 1). Sonnet. Brief on the thread. tw-4xyq follows it at ~9:08 PM.
