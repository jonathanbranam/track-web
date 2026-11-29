+++
id = "tw-du7x"
title = "Xmas admin: duplicate Blank tags heading; view-as picker crowds Tags link on phone"
kind = "bug"
state = "built"
created_at = "2026-11-29T16:01:51.473Z"
updated_at = "2026-11-29T16:14:31.627959Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-nits",
]
branch = "bridle/xmas-nits"
commit = "d43380a76cd0a163266e402d84199d7f53462212"
summary = "Two cosmetic fixes in client-xmas admin, no behaviour or server change. (1) admin/TagsPage.tsx: the batch header row rendered 'Blank tags (n)' and TagList rendered the same heading again on the Tags page; the batch header now shows only for a generated batch ('New batch (n)' with Show all blank), so the Blank tags section carries the heading once. (2) App.tsx: the header is flex-wrap with gap-y-2, so at phone width the View as picker (already ml-auto) drops to its own line on the right instead of squeezing the nav; at desktop width everything still fits on one line, so layout is unchanged. CHANGELOG Fixed line added. Not browser-verified by the worker (no dev server per rules); manager-1 checks 390px and desktop on the preview. Check: scripts/bridle-check.sh exit 0, vitest 30 passed (4 files), on commit d43380a. Decision: wrap rather than shrink or move the picker, since it keeps the picker's existing position on desktop."
ticket = "du7x"
+++

docs/tickets/open/xmas-ui-nits-du7x.md

## Thread

### note · external:aide · 2026-11-29T16:01:56.042Z
readied by external:aide

### note · external:aide · 2026-11-29T16:01:56.105Z
aide: readied (small self-evident fix; the human asked for it, quoted in the ask).

### note · agent:xmas-nits · 2026-11-29T16:14:31.627Z
built: d43380a76cd0a163266e402d84199d7f53462212 (branch bridle/xmas-nits)
