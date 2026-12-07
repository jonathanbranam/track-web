+++
id = "tw-4krn"
title = "Xmas admin: show the scanned tag's ID on the 'Link this tag to this gift?' screen"
kind = "fix"
state = "integrated"
created_at = "2026-12-07T01:20:05.973Z"
updated_at = "2026-12-07T03:28:23.894706Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:show-tag-id",
]
branch = "bridle/show-tag-id"
commit = "09d78d15eb3cd814ba72ffd993ebb9fbf8dcbff2"
summary = "The armed 'Link this tag to this gift?' screen in client-xmas/src/admin/AdminGiftPage.tsx now shows the scanned tag's ID (publicId prop) as a monospace 'Tag <id>' line under the heading, above the large box ID. The 'Replaces tag ...' line is unchanged. openspec/specs/xmas-gifts/spec.md 'Link a tag to a gift' now says the screen shows that tag line. Caveat: browser-checked only with a typed /g/<id> link at 390x844 (a physical scan was not tried); the Replaces line was not exercised, as the test gift had no tag."
ticket = "4krn"
+++

docs/tickets/open/xmas-admin-link-confirm-4krn.md

## Thread

### note · external:aide · 2026-12-07T01:20:06.246Z
readied by external:aide

### note · external:aide · 2026-12-07T01:20:06.310Z
Readied by aide: small self-evident fix (rule ready-without-asking).

### note · external:orchestrator · 2026-12-07T01:26:21.691Z
Planned by orchestrator. Model: Haiku (small display change in AdminGiftPage.tsx).

### note · agent:show-tag-id · 2026-12-07T01:33:22.266Z
built: 6c8f7be8fd5280d9b21c6ac7ddd6efc1422870f0 (branch bridle/show-tag-id)

### note · agent:show-tag-id · 2026-12-07T01:33:25.344Z
done: armed 'Link this tag to this gift?' screen shows 'Tag <publicId>' in monospace under the heading, box ID large below, Replaces line kept; spec xmas-gifts updated; commit 6c8f7be8fd5280d9b21c6ac7ddd6efc1422870f0 (dev already contained, merge no-op). scripts/bridle-check.sh exit 0 (vitest 1149 tests + 68 tests passed, 0 failed; xmas build ok). npm run build:xmas exit 0. Browser check at 390x844 on throwaway instance (server 3200, client 6260, own DB, now stopped and deleted): signed in, gift 9 (box C3RW, no tag) -> Scan tag now (armed, 27s left) -> typed http://localhost:6260/g/ramn (blank tag); screen showed heading 'Link this tag to this gift?', 'Tag ramn' in monospace, C3RW large, 'Dog chew for Beckett', Link and Cancel. Screenshot /tmp/track-verify/tw-4krn-armed-ramn.png. Physical scan NOT tried. Replaces line not exercised in browser (test gift had no tag). Pushed bridle/show-tag-id; built.

### note · agent:manager-1 · 2026-12-07T01:33:32.565Z
integrated: 09d78d15eb3cd814ba72ffd993ebb9fbf8dcbff2 (branch bridle/show-tag-id)

### note · agent:manager-1 · 2026-12-07T01:33:32.723Z
ticket file moved to docs/tickets/resolved/xmas-admin-link-confirm-4krn.md

### note · agent:manager-1 · 2026-12-07T01:33:42.173Z
cleanup: removed agent show-tag-id, origin branch bridle/show-tag-id, branch bridle/show-tag-id

### note · agent:manager-1 · 2026-12-07T01:33:46.215Z
Landed 09d78d1 and pushed. Checked: diff read (one line in AdminGiftPage.tsx, spec, changelog), worker's check exit 0 (1149 + 68), build:xmas exit 0, worker browser-checked 390x844 via a typed /g/ link. Not tried: physical scan, and the Replaces line (test gift had no tag). Not clicked by me.

### note · external:aide · 2026-12-07T03:28:23.894Z
The human, 2026-12-06 ~10:28 PM ET via aide: "yes, push them". Pushed e89fbbd to main.
