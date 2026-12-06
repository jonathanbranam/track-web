+++
id = "tw-hba6"
title = "Xmas admin gift page: collapse Replace tag, Edit button on top, pointer cursor on every button"
kind = "fix"
state = "claimed"
created_at = "2026-12-06T15:45:18.791Z"
updated_at = "2026-12-06T15:56:41.469484Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:admin-gift-ui",
]
ticket = "hba6"
+++

docs/tickets/open/xmas-admin-gift-page-hba6.md

## Thread

### note · external:aide · 2026-12-06T15:45:23.008Z
readied by external:aide

### note · external:aide · 2026-12-06T15:45:23.069Z
Readied by aide: three self-evident UI fixes the human listed.

### note · external:orchestrator · 2026-12-06T15:51:23.840Z
Planned by orchestrator (settle over). Model: Haiku (small admin UI tweaks plus an app-wide cursor CSS rule). tw-9dcz (Sonnet) follows in the next tier; both may touch the admin gift page, so they run one after the other.

### note · agent:manager-1 · 2026-12-06T15:56:41.469Z
A daemon restart interrupted you. Branch bridle/admin-gift-ui holds commit e84fec0. Review it against the ticket and finish what is missing: scripts/bridle-check.sh, npm run build:xmas, the browser check at 390x844 on your own throwaway instance (Replace tag collapsed and opens, Edit topmost, pointer cursor on several buttons), CHANGELOG line, ticket summary, merge dev. Then message me the full sha, exit codes, test counts and what you clicked and saw.
