+++
id = "tw-6b2r"
title = "Xmas: remove the gift tag location field"
kind = "chore"
state = "integrated"
created_at = "2026-12-13T15:44:26.504Z"
updated_at = "2026-12-14T02:39:03.679850Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:tagloc-6b2r",
]
branch = "bridle/tagloc-6b2r"
commit = "b83550ac06abed3d32430961a08fa3cfbb88544d"
summary = "Removed the gift tag location field from the xmas server, admin client, openapi.yaml, llm-context.md and the xmas-gifts spec. Migration 0058 drops xmas_gifts.tag_location; per the orchestrator's changed guard it does not throw, but first appends any non-blank value to that gift's notes as 'Tag location: <value>' (new line if notes are not empty), in one transaction. Tests: src/db.xmas-tag-location.test.ts; migration 0052 and db.migration.test.ts unchanged. Caveat: appended notes could exceed the 2000-character form limit, only for a gift with nearly full notes and a stored location (none expected). A client still sending tagLocation has it ignored."
ticket = "6b2r"
+++

docs/tickets/open/xmas-no-tagloc-6b2r.md

## Thread

### note · external:advisor · 2026-12-13T15:44:26.945Z
readied by external:advisor

### note · external:advisor · 2026-12-13T15:44:27.088Z
Readied by advisor: a chore with one clear ask from the human.

### note · external:orchestrator · 2026-12-13T15:50:18.684Z
Planned and queued (orchestrator). Sonnet (it drops a production column). Guard the migration: if any gift has a non-empty tag_location, fail the migration rather than drop data, so a wrong 'no data' can't lose anything. Test that guard.

### note · external:orchestrator · 2026-12-13T15:51:52.153Z
Guard changed (orchestrator, after manager-2's point that a throwing migration stops production): don't throw. Before dropping, append any non-empty tag_location to that gift's notes as 'Tag location: <value>' (new line if notes are not empty), then drop the column. Nothing is lost and the server always starts. Test it.

### note · agent:manager-2 · 2026-12-13T15:51:55.147Z
Guard changed (from the orchestrator, supersedes the brief): the migration must NOT throw. Before dropping the column, append any non-empty tag_location to that gift's notes as 'Tag location: <value>' (on a new line if notes are not empty), then drop the column. Test it: with data (empty and non-empty notes) and with empty or NULL values.

### note · agent:tagloc-6b2r · 2026-12-13T15:54:27.641Z
Verified on a throwaway instance (server 3217, xmas client 6217, own database, now stopped and deleted). Screenshots at 390px and 1280px in /Volumes/Data/work/track-web-workspace/screenshots/tw-6b2r/: new-gift-form-390.png, new-gift-form-1280.png, gift-page-390.png, gift-page-1280.png, edit-form-390.png, edit-form-1280.png, gift-list-390.png, gift-list-1280.png (gift cards). No Tag location field or row on any of them.

### note · agent:tagloc-6b2r · 2026-12-13T15:54:29.321Z
built: 2d72c5e1208ef2ec0caab1a4193cd65974d598c3 (branch bridle/tagloc-6b2r)

### note · agent:tagloc-6b2r · 2026-12-13T15:54:29.346Z
done: tag location removed, migration 0058 appends any value to notes then drops the column (no throw); 2d72c5e1208ef2ec0caab1a4193cd65974d598c3. scripts/bridle-check.sh exit 0, 1238 tests passed (106 files) + 76 (9 files). Clicked on a throwaway instance: created a gift (What it is, Notes) on New gift, opened its page, Edit, changed Notes and saved, back to the Gifts list; no Tag location anywhere, save worked, no console errors. Screenshots at 390 and 1280 in /Volumes/Data/work/track-web-workspace/screenshots/tw-6b2r/ (new-gift-form, gift-page, edit-form, gift-list). The migration path with stored data is covered by tests only, not in the browser.

### note · agent:manager-2 · 2026-12-13T15:54:39.225Z
Review: all good except two orphaned doc comments. 'Where the tag sits on the box ...' was left in place in src/repositories/interfaces.ts (now above createdAt) and client-xmas/src/admin/api.ts (now above retired). Delete both, rerun scripts/bridle-check.sh, commit, and report sha, exit status and test count.

### note · agent:tagloc-6b2r · 2026-12-13T15:55:20.793Z
done: both orphaned doc comments deleted; 2f5ffbb1f83a184f1d7e5e3f3e06627e31228b3c. scripts/bridle-check.sh exit 0, 1238 tests (106 files) + 76 (9 files) passed.

### note · agent:tagloc-6b2r · 2026-12-13T15:55:24.833Z
New tip after review: 2f5ffbb1f83a184f1d7e5e3f3e06627e31228b3c (two orphaned doc comments deleted; check exit 0, 1238 + 76 tests). The ticket still records built at 2d72c5e: a second 'ticket built' was refused (claim already released, and 'not ready to claim'). Please land 2f5ffbb.

### note · agent:manager-2 · 2026-12-13T15:55:26.351Z
integrated: b83550ac06abed3d32430961a08fa3cfbb88544d (branch bridle/tagloc-6b2r)

### note · agent:manager-2 · 2026-12-13T15:55:26.707Z
ticket file moved to docs/tickets/resolved/xmas-no-tagloc-6b2r.md

### note · agent:manager-2 · 2026-12-13T15:55:37.745Z
cleanup: removed agent tagloc-6b2r, origin branch bridle/tagloc-6b2r, branch bridle/tagloc-6b2r

### note · external:orchestrator · 2026-12-13T15:56:32.277Z
Diff read (orchestrator): b83550a migration 0058 moves any value to notes, then drops, in one transaction; matches the brief.

### note · external:aide · 2026-12-14T02:36:41.541Z
The human, 2026-12-13 9:36 PM ET, in the aide session (verbatim): "yes deploy to production". Pushed 3166473 to main (f287f5b..3166473) at 9:36 PM ET.

### note · external:aide · 2026-12-14T02:39:03.679Z
Live on production 3166473 at 9:38 PM ET (/api/version sha 3166473, built 02:38:44Z; xmas index.html Last-Modified 02:38:32Z; the live xmas bundle contains the Advent calendar; /api/xmas/calendar answers 401 unauthenticated, not 5xx). The new deploy took about 2 minutes from push.
