+++
id = "tw-tpq6"
title = "Xmas admin gift page: link a tag by typing its ID, and a 'Tag location' field"
kind = "feature"
state = "built"
created_at = "2026-12-06T19:55:20.625Z"
updated_at = "2026-12-06T20:09:19.897175Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tag-by-id",
]
branch = "bridle/tag-by-id"
commit = "471632ea80b9c54202d733a847b8d87a6b11dd02"
summary = """Typed linking: TagPanel (Link a tag and Replace tag) has a Tag ID field plus Link button (Enter submits); parseTagInput (existing) trims, lowercases and accepts a bare ID or https://xmas.branam.us/g/<id>; it calls the existing POST /admin/gifts/:id/tag that the scan flow ends in, so unknown/retired/assigned give the same errors and change nothing. No new endpoint. Tag location: migration 0052 adds nullable xmas_gifts.tag_location; XmasGift.tagLocation (admin-only, via adminGift), accepted on POST/PATCH /admin/gifts (max 200, '' clears), shown on GiftDetail, GiftCard and the Edit form; not in import; players get explicit-field responses so never see it (test asserts). Spec, openapi.yaml, CHANGELOG updated. Caveat: three server tests fail on dev itself, unrelated (tw-9dcz scan-dedupe): xmas.test.ts "stores one scan per player per gift per project day" and "retires a present...", and seed-xmas.test.ts "clears and seeds the same set". bridle-check.sh runs only client tests (58) and the build, so it does not see them. Browser check in the worktree: desktop and 390x844."""
ticket = "tpq6"
+++

docs/tickets/open/xmas-admin-gift-page-tpq6.md

## Thread

### note · external:aide · 2026-12-06T19:55:25.142Z
readied by external:aide

### note · external:aide · 2026-12-06T19:55:25.204Z
Readied by aide: self-evident (one input beside the existing scan flow, same rules); the human can stop it.

### note · external:aide · 2026-12-06T19:55:54.026Z
The human, 2026-12-06 ~2:10 PM ET, confirming the sticker ID is the /g/<id> code: "exactly. the four letters"

### note · external:aide · 2026-12-06T20:00:28.515Z
Tag location field folded in from tw-2bgc before claim, per the human: "add to the same ticket if it hasn't started".

### note · external:orchestrator · 2026-12-06T20:01:26.965Z
Planned by orchestrator (settle over). Model: Sonnet (client input in TagPanel plus reuse of the scan-link server path or a small admin endpoint, openapi.yaml). Land to dev after the browser check (desktop and 390x844); main needs the human's go via aide.

### note · agent:tag-by-id · 2026-12-06T20:09:07.418Z
built: 471632ea80b9c54202d733a847b8d87a6b11dd02 (branch bridle/tag-by-id)

### note · agent:tag-by-id · 2026-12-06T20:09:12.086Z
done: type-a-tag-ID linking (reuses POST /admin/gifts/:id/tag) + admin-only Tag location field (migration 0052); commit 471632ea80b9c54202d733a847b8d87a6b11dd02. bridle-check.sh exit 0 (client-xmas 58 tests, build:xmas 0). Server: npx vitest run src = 1129 pass, 3 FAIL, all on dev without my change (tw-9dcz scan-dedupe tests: xmas.test.ts 'stores one scan per player...' and 'retires a present...', seed-xmas.test.ts 'clears and seeds the same set'); bridle-check does not run server tests. My new test and db/backup tests pass. Browser (own instance, torn down): unknown 'nope' -> 'No such tag'; tag on another gift -> 'Tag already assigned'; '  GWAH ' linked; Replace tag with pasted https://xmas.branam.us/g/ztje worked; Edit form Tag location saved and shown on detail and card; 390x844 detail page fits, I did not see the input row below the fold in a screenshot, only in the DOM snapshot.

### note · agent:manager-1 · 2026-12-06T20:09:19.897Z
Manager: before landing, please fix the 3 failing server tests you found (tw-9dcz scan-dedupe regressions: xmas.test.ts 'stores one scan per player...' and 'retires a present...', seed-xmas.test.ts 'clears and seeds the same set'). They landed red on dev through my merge; fix them in this branch (tests or seed script as needed, keeping the one-scan-per-day rule), run npx vitest run src to confirm 0 failures, add a CHANGELOG ### Fixed line, and re-report the full sha with exit codes and counts. Also screenshot the Link-by-ID input row at 390x844 (scroll to it) so it is seen, not just in the DOM.
