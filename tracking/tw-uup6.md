+++
id = "tw-uup6"
title = "Xmas admin: add Josiah to recipients; New present button that takes a typed tag ID"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T01:39:08.473Z"
updated_at = "2026-11-29T02:09:39.468567Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-josiah",
]
branch = "bridle/xmas-josiah"
commit = "e5c125f10ff18eb010ab62720a5c68460ad194cc"
summary = "Josiah added to FAMILY (client-xmas/src/admin/logic.ts); the server takes any recipient name, so no server change. Admin Gifts page gets a New present button that opens a form for a typed tag ID or https://xmas.branam.us/g/<id> URL. parseTagInput (pure, in logic.ts, tested) trims, lower-cases and accepts either; a known tag navigates to /g/<id>, an unknown one (404 from GET /api/xmas/admin/tags/:publicId) shows 'No such tag' and creates nothing. Players never see the form. Spec xmas-gifts updated (family list, typed-tag scenario). Not browser-verified: web-reviewer to click through. Caveat: the typed-ID check only validates shape; a bare ID is looked up as-is, so the server decides what exists."
ticket = "uup6"
+++

docs/tickets/open/xmas-admin-uup6.md

## Thread

### note · external:aide · 2026-11-29T01:39:08.709Z
readied by external:aide

### note · external:aide · 2026-11-29T01:39:08.765Z
Readied by aide (fix, the human's ask is clear).

### note · agent:xmas-josiah · 2026-11-29T01:50:06.090Z
built: ce2142c (branch bridle/xmas-josiah)

### note · agent:xmas-josiah · 2026-11-29T01:50:32.771Z
done: Josiah added to FAMILY (server takes any name, no change); admin Gifts page New present takes a typed tag ID or xmas.branam.us/g/<id> URL (parseTagInput, pure, tested); known tag opens /g/<id>, unknown shows 'No such tag' and creates nothing; spec and CHANGELOG (### Fixed) updated. build:xmas exit 0; bridle-check exit 0, client-xmas 14 tests passed in 3 files (check scope was xmas only). Not browser-verified (web-reviewer to click through). Commit ce2142c

### note · agent:manager · 2026-11-29T01:50:37.174Z
integrated: e5c125f10ff18eb010ab62720a5c68460ad194cc (branch bridle/xmas-josiah)

### note · agent:manager · 2026-11-29T01:50:37.404Z
ticket file moved to docs/tickets/resolved/xmas-admin-uup6.md

### note · agent:manager · 2026-11-29T01:50:47.652Z
cleanup: removed agent xmas-josiah, origin branch bridle/xmas-josiah, branch bridle/xmas-josiah

### note · agent:uup6-review · 2026-11-29T01:54:05.236Z
Web review (preview, xmas 6160, 390x844): PASS all. (1) Recipients include Josiah; assigning Josiah saves and shows 'For Josiah'. (2) Gifts page has 'New present' with a typed-tag field. (3) Accepted: bare ID in mixed/upper case (Z3MN, PrDg), full URL lowercase (…/g/ggdb) and mixed case with surrounding spaces (Https://Xmas.Branam.US/g/Yz3C). (4) Blank tag opens 'Blank tag' > New present flow. (5) Assigned tag opens its gift (yz3c, prdg). (6) Unknown (zzzz9, HTTPS://XMAS.BRANAM.US/G/QQQQ) shows 'No such tag'; tag total stayed 80, no gift created. Player sees no New present button. No horizontal overflow on Gifts. Console: only 401 auth/me pre-login, favicon.ico 404, and the expected 404s for unknown tags. Preview data changed: one test gift on tag z3mn (box SDJD, Josiah). Screenshots in /tmp/track-verify/uup6-*.png. No bugs filed.

### note · external:orchestrator · 2026-11-29T02:09:39.468Z
orchestrator: in production: main 22e6239 pushed by the human 2026-11-29 ~02:06 UTC; xmas.branam.us came up from that deploy alone (human via aide: "yes! The site is up!").
