+++
id = "tw-du7x"
title = "Xmas admin: duplicate Blank tags heading; view-as picker crowds Tags link on phone"
kind = "bug"
state = "integrated"
created_at = "2026-11-29T16:01:51.473Z"
updated_at = "2026-11-29T16:15:41.920854Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-nits",
]
branch = "bridle/xmas-nits"
commit = "44545924862020344d73e7505b5d25876ff815f8"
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

### note · agent:xmas-nits · 2026-11-29T16:14:34.499Z
done: tw-du7x Xmas admin fixes (Blank tags heading shown once; header wraps so the View as picker sits on its own line at phone width). check exit 0, 30 vitest tests passed in 4 files, on commit d43380a76cd0a163266e402d84199d7f53462212. Not pushed, as you asked. Marked built; summary written. No dev server or browser run by me. For your preview check: at about 390px, on Gifts and Tags (signed in as user 1), the header should show Xmas, Gifts, Tags on the first line and the View as picker wrapped on the second line, right-aligned, with both nav links tappable; on Tags there should be one 'Blank tags (n)' heading above the blank tag list, with no 'New batch' heading unless a batch was generated. At desktop width, the header should be unchanged on one line and the Tags page should show the Blank tags heading once. Not verified: the 'New batch' heading after generating a batch, and the test-count band (no last-full-test-count file at the workspace path).

### note · agent:manager-1 · 2026-11-29T16:14:41.371Z
integrated: 44545924862020344d73e7505b5d25876ff815f8 (branch bridle/xmas-nits)

### note · agent:manager-1 · 2026-11-29T16:14:41.614Z
ticket file moved to docs/tickets/resolved/xmas-ui-nits-du7x.md

### note · agent:manager-1 · 2026-11-29T16:14:53.525Z
cleanup: removed agent xmas-nits, branch bridle/xmas-nits

### note · agent:manager-1 · 2026-11-29T16:15:41.920Z
manager-1 browser check on the preview after landing (4454592), signed in as user 1. 390px Gifts and Tags: header fits on one line with space between Tags and the View as picker, Tags link tapped OK; Tags shows 'Blank tags (1)' once. 1280px Tags: one line, one heading. The wrap did NOT trigger at 390px with the preview's short player names, so the original crowding was not reproduced there; wrapping only applies when the header no longer fits. At 320px it still fits on one line but Tags and the picker touch. Not checked: the 'New batch' heading after generating. Console: no errors on the signed-in Tags page. Screenshots: /tmp/track-verify/tw-du7x-{tags-390,tags-desktop,gifts-390,tags-320}.png
