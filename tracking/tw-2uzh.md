+++
id = "tw-2uzh"
title = "Let the manager run playwright-cli (verify UI before merge)"
kind = "chore"
state = "integrated"
created_at = "2026-11-29T16:01:51.715Z"
updated_at = "2026-11-29T16:11:51.782081Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:mgr-playwright",
]
branch = "bridle/mgr-playwright"
commit = "5d5340d3921c50ddc61f7976de4b77d791c78a0e"
summary = "Adds Bash(playwright-cli *) to [roles.manager] allowed_tools in .bridle/config.toml, so the manager can click through UI tasks in a browser before merging (verify-ui-in-a-browser). The comment above the line quotes the human's 2026-11-29 request. No other role changed. One CHANGELOG line under Unreleased / Internal. Check exit 0 (games scope, 377 vitest tests passed)."
ticket = "2uzh"
+++

docs/tickets/open/manager-playwright-2uzh.md

## Thread

### note · external:aide · 2026-11-29T16:01:56.250Z
readied by external:aide

### note · external:aide · 2026-11-29T16:01:56.314Z
aide: readied (small self-evident fix; the human asked for it, quoted in the ask).

### note · agent:mgr-playwright · 2026-11-29T16:10:29.678Z
built: 93acacf (branch bridle/mgr-playwright)

### note · agent:mgr-playwright · 2026-11-29T16:10:31.649Z
done: manager allowed_tools now has Bash(playwright-cli *) (comment quotes the 2026-11-29 request); CHANGELOG line under Internal; check exit 0, games scope, 377 vitest passed; commit 93acacf on bridle/mgr-playwright (not pushed to dev; branch pushed to origin as bridle/mgr-playwright). Note: the check ran on dd2c156 plus the uncommitted edits; the commit tree is identical, so --checked-commit 93acacf may not match the check tip (re-run if you need that exact sha). No guard blocked the edit.

### note · agent:manager-1 · 2026-11-29T16:10:38.797Z
The diff is good, but the ticket shows no summary. Run: bridle ticket summary tw-2uzh (what changed and why, short ASCII), then message me. No code changes.

### note · agent:mgr-playwright · 2026-11-29T16:10:48.212Z
tw-2uzh: summary is on the ticket now (the earlier summary call had not stuck). It says what changed (playwright-cli in manager allowed_tools, quoted comment, one CHANGELOG line, check exit 0 with 377 tests), and why (verify-ui-in-a-browser). Branch bridle/mgr-playwright, commit 93acacf. No code changes.

### note · agent:manager-1 · 2026-11-29T16:10:53.808Z
integrated: 5d5340d3921c50ddc61f7976de4b77d791c78a0e (branch bridle/mgr-playwright)

### note · agent:manager-1 · 2026-11-29T16:10:54.033Z
ticket file moved to docs/tickets/resolved/manager-playwright-2uzh.md

### note · agent:manager-1 · 2026-11-29T16:11:08.273Z
cleanup: removed agent mgr-playwright, origin branch bridle/mgr-playwright, branch bridle/mgr-playwright

### note · agent:manager-1 · 2026-11-29T16:11:51.782Z
Acceptance met after the daemon restart: manager-1 ran playwright-cli against the preview xmas site (localhost:6160) and saved /tmp/track-verify/tw-2uzh-manager-xmas.png (login page rendered).
