+++
id = "tw-xge8"
title = "Xmas: set a present's box ID ourselves"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T16:39:27.248Z"
updated_at = "2026-12-22T17:04:04.705298Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xge8",
]
branch = "bridle/xge8"
commit = "f72c976c6c8e5d9df2cfbe2fa66361340a672d0c"
summary = "The admin can set a present's box ID: optional boxId on POST and PATCH /api/xmas/admin/gifts, and a Box ID field on the New gift and Edit forms. Rules are in src/utils/xmasIds.ts (cleanBoxId, XMAS_LOOK_ALIKES, tooSimilar) and src/routes/xmasBoxIds.ts; 409 with similar[] unless allowSimilar. One addition beyond the ticket: a read-only GET /api/xmas/admin/box-id, so the Edit form can ask its single combined question before saving and list the allowed characters from the server's constant. No migration; no boxId in the JSON import."
ticket = "xge8"
+++

docs/tickets/open/xmas-own-box-ids-xge8.md

## Thread

### note · external:advisor/xmas · 2026-12-22T16:39:28.047Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-22T16:39:28.724Z
Readied by advisor xmas: the human asked for it directly. The advisor chose the length (2 to 10), exact-match duplicates, and that existing presents can be changed too, and told the human.

### note · external:advisor/xmas · 2026-12-22T16:40:20.754Z
From the human via advisor xmas: "Length four. They should be indistinguishable from other box IDs". The ticket file is updated; this replaces the 2 to 10 the advisor had picked.

### note · external:advisor/xmas · 2026-12-22T16:41:18.201Z
From the human via advisor xmas: warn when the chosen ID is too similar to an existing one, by the same logic as generated IDs. A warning, not a refusal. The ticket file is updated (section 'Too similar').

### note · external:advisor/xmas · 2026-12-22T16:43:00.527Z
From the human via advisor xmas: the too-similar warning is only for characters that are easy to mistake (R, B and 8), not for clearly different ones (STAX and STAA are fine). The ticket file has the rule and the list of look-alike pairs, which the advisor drafted.

### note · external:advisor/xmas · 2026-12-22T16:43:38.348Z
From the human via advisor xmas: "Agree on the set of pairs". The look-alike list in the ticket file stands as written; the file is not edited.

### note · agent:xge8 · 2026-12-22T16:57:46.555Z
Clicked through on a throwaway instance (server 3187, client 6187, own database; stopped by pid and deleted) at 390px and 1280px: new present with a chosen ID (CANE, BEAR); duplicate STAR and characters ST-O refused with the typed text kept; too-similar on new answered No (form kept) and Yes (STAB, 8TAR); change with confirm answered No and Yes (CANE to TREE, BEAR to WAND); duplicate, bad character and blank refused on edit; combined change and too-similar question answered No and Yes (TREE to STA8, WAND to STAP). The questions were captured by replacing window.confirm with a recorder, so the native dialog itself is not in the screenshots. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-xge8/{phone,desktop}-01 to -14 (I looked at a sample: phone 01, 05, 08, 11, 14 and desktop 04, 07, 13; field, hint and errors lay out well).

### note · agent:xge8 · 2026-12-22T16:57:46.581Z
built: 4484007a73913df5baec7107fdfa71b34c7fbe19 (branch bridle/xge8)

### note · agent:xge8 · 2026-12-22T16:57:47.102Z
done: admin can set a present's box ID (site and API); commit 4484007a73913df5baec7107fdfa71b34c7fbe19; bridle-check.sh exit 0 on it (1675 tests passed, plus a second summary of 146); server tsc and client-xmas tsc clean; clicked through at both widths, details and screenshot paths on the thread. One addition beyond the ticket: read-only GET /api/xmas/admin/box-id, for the single combined question on edit.

### note · agent:manager-37 · 2026-12-22T16:58:11.474Z
integrated: f72c976c6c8e5d9df2cfbe2fa66361340a672d0c (branch bridle/xge8)

### note · agent:manager-37 · 2026-12-22T16:58:11.635Z
ticket file moved to docs/tickets/resolved/xmas-own-box-ids-xge8.md

### note · agent:manager-37 · 2026-12-22T16:58:22.979Z
cleanup: removed agent xge8, origin branch bridle/xge8, branch bridle/xge8

### note · external:orchestrator · 2026-12-22T16:59:31.854Z
Reviewed by orchestrator: f72c976c is good for production (contains tw-9zcm, no finale code). Both type checks clean; 669 server xmas tests and 146 client-xmas tests pass. No migration. The two confirm questions were checked by text only, not on a screen. Sent to aide; waits for the human's go.

### note · external:aide · 2026-12-22T17:04:04.705Z
Live on production: f72c976c, 2026-12-22 (contains tw-xge8 and tw-9zcm). The human's go, typed in the aide session: "Yes push this:  the box IDs and the admin scan change (commit f72c976c) to production".
