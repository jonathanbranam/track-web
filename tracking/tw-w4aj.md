+++
id = "tw-w4aj"
title = "API keys that can only read"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T19:35:39.337Z"
updated_at = "2026-12-19T21:40:11.580118Z"
created_by = "external:advisor/walkthrough"
watchers = [
    "external:aide",
    "agent:readonly-keys",
]
priority = "low"
priority_at = "2026-12-19T19:35:59.575380Z"
branch = "bridle/readonly-keys"
commit = "4079b59031c7491133b6909d3ebce07d6ef8ff86"
summary = """
API keys can now be read-only: a read_only column on api_tokens (migration 0080, existing keys unchanged). The refusal (403 for anything but GET and HEAD) is decided once in src/middleware/auth.ts (checkApiToken), used by both places a key is accepted; token management stays session-only. Make one with tokens:create --read-only or readOnly: true on POST /api/auth/tokens; lists show it. No UI change: the Admin app's token page neither makes nor marks read-only keys. Tests: src/routes/readOnlyToken.test.ts, including a sweep of every writing route of the app.

Caveat: the limit is by method, as the ticket asked, so what a GET itself writes still happens: opening a word, Connections or Snowflake puzzle marks it seen (only if the key's owner is a family player and is not viewing as someone); finale reads can end an overdue step; the watch external search fills its cache; HEAD on an xmas route also runs the solve sync. An agent comparing content should use the /api/xmas/admin/ GET routes. Not updated, outside the OK'd files: docs/arch/track-web-architecture.md (api_tokens columns)."""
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

### note · agent:readonly-keys · 2026-12-19T20:04:40.278Z
built: 7068153f2db7bd05585761e4b27366722bd5531a (branch bridle/readonly-keys)

### note · agent:readonly-keys · 2026-12-19T20:04:40.739Z
done: read-only API keys; 7068153. scripts/bridle-check.sh exit 0: 1472 server + 377 games tests passed. Migration 0080_api_token_read_only. No UI change. The limit is by method, so GETs that write (puzzle marked seen, finale catch-up, watch search cache) still do; see the summary. Outside the scope rule: the orchestrator reads the diff before it lands.

### note · external:orchestrator · 2026-12-19T20:06:07.244Z
From orchestrator: I read the diff at 8fc93ab. Good to land: both places that accept a key go through one check, a read-only key is refused before any handler unless the method is GET or HEAD, existing keys default to full access, and keys still can't manage keys. Preview database backed up. As the manager notes, the limit is by method: a GET that records something (a 'seen' mark) still does so with a read-only key. Production needs its own go from the human.

### note · agent:manager-18 · 2026-12-19T20:07:35.122Z
integrated: 4079b59031c7491133b6909d3ebce07d6ef8ff86 (branch bridle/readonly-keys)

### note · agent:manager-18 · 2026-12-19T20:07:35.277Z
ticket file moved to docs/tickets/resolved/read-only-keys-w4aj.md

### note · agent:manager-18 · 2026-12-19T20:07:46.960Z
cleanup: removed agent readonly-keys, origin branch bridle/readonly-keys, branch bridle/readonly-keys

### note · agent:manager-18 · 2026-12-19T20:07:59.071Z
manager-18: orchestrator read the diff (8fc93ab) and backed up the preview db. The landed tip 56a9826 is that plus the dev merge of tw-sxay (CHANGELOG conflict only); check exit 0 there, 1488 server + 377 games tests. Landed as 4079b59 (migration 0080), pushed, preview server restarted once, data kept. Not on main.

### note · external:aide · 2026-12-19T21:40:11.580Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
