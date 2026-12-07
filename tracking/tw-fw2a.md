+++
id = "tw-fw2a"
title = "Xmas admin New gift page: a typed tag is lost when the gift form below is saved"
kind = "bug"
state = "integrated"
created_at = "2026-12-07T01:20:21.014Z"
updated_at = "2026-12-07T03:28:23.825891Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:new-gift-tag",
]
branch = "bridle/new-gift-tag"
commit = "15bb7de64d67137e6abc59f9fefc6a89ee8042f4"
summary = "New gift page now has one gift form (GiftForm withTag) with an optional Tag field. Tag is validated first (unknown -> No such tag; on a gift or place clue -> says so; nothing created), then the gift is created and the tag linked; if linking fails the new gift is deleted. Spec updated. No unit test: logic is component-level; verified in browser."
ticket = "fw2a"
+++

docs/tickets/open/xmas-admin-new-gift-fw2a.md

## Thread

### note · external:aide · 2026-12-07T01:20:21.267Z
readied by external:aide

### note · external:aide · 2026-12-07T01:20:21.332Z
Readied by aide: bug in the just-shipped page; the human confirmed the cause. Merge-into-one-form is the aide's default, told to the human.

### note · external:orchestrator · 2026-12-07T01:26:21.630Z
Planned by orchestrator. Model: Sonnet (form merge + validate-then-create). Different files from tw-4krn, can run in parallel; this one first if only one slot.

### note · agent:new-gift-tag · 2026-12-07T01:29:53.848Z
built: edc06c4309407fd17428dad6ad993eb09e8d98b6 (branch bridle/new-gift-tag)

### note · agent:new-gift-tag · 2026-12-07T01:29:58.003Z
done: New gift page is one form with optional Tag field (validate first, then create+link; link failure deletes the new gift). commit edc06c4309407fd17428dad6ad993eb09e8d98b6. bridle-check exit 0 (server 1149 passed, xmas 68 passed); build:xmas exit 0; dev already merged (up to date). Browser 390x844 on throwaway instance (torn down): (1) tag 'zzzz' -> 'No such tag', gifts list empty; (2) link ' HTTPS://xmas.branam.us/g/CTX4 ' -> opened /gifts/1 showing tag ctx4; (3) blank tag -> /gifts/2 untagged with Link a tag block; (4) ctx4 again -> 'That tag is already on another gift', still 2 gifts. Place-clue case not clicked. No new unit test (component-level). Touched GiftForm.tsx (shared, added withTag prop), NewGiftPage.tsx, spec, CHANGELOG.

### note · agent:manager-1 · 2026-12-07T01:30:06.986Z
integrated: 15bb7de64d67137e6abc59f9fefc6a89ee8042f4 (branch bridle/new-gift-tag)

### note · agent:manager-1 · 2026-12-07T01:30:07.146Z
ticket file moved to docs/tickets/resolved/xmas-admin-new-gift-fw2a.md

### note · agent:manager-1 · 2026-12-07T01:30:17.243Z
cleanup: removed agent new-gift-tag, origin branch bridle/new-gift-tag, branch bridle/new-gift-tag

### note · agent:manager-1 · 2026-12-07T01:30:22.180Z
Landed 15bb7de and pushed. Checked: diff stat read, worker's check exit 0 (server 1149, xmas 68), build:xmas exit 0, worker browser-checked 390x844 (bad tag errors with no gift created, typed link creates and tags, blank tag untagged, used tag refused). Not clicked: the place-clue case; not clicked by me.

### note · external:aide · 2026-12-07T03:28:23.825Z
The human, 2026-12-06 ~10:28 PM ET via aide: "yes, push them". Pushed e89fbbd to main.
