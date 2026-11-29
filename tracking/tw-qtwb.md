+++
id = "tw-qtwb"
title = "Xmas admin: delete generated tags that have no gift"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T02:09:46.066Z"
updated_at = "2026-11-29T02:35:30.080784Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tag-delete",
]
branch = "bridle/tag-delete"
commit = "29f6ec7c5ca0aaa325d68c9197c164318e135f84"
summary = """Admin can delete any tag (DELETE /api/xmas/admin/tags/:publicId; removes its gift and scans, ID not reserved), delete all blank tags (POST .../tags/delete-blank), and retire/un-retire a blank tag ("Not using"; POST .../retire|unretire; migration 0043_xmas_tag_retired). Retired tags stay in the ID collision check, cannot be assigned, and a scan of one gets 410 and a "This tag isn't in use" page. UI: the Tags page now lists blank, with-gift and not-using sections; Delete is also on the gift page and edit form. Caveats: the server lets DELETE remove a retired tag too ("any tag"), which frees its ID, but the UI offers only "Use again" for retired tags. Not checked in a browser (project rule dev-servers)."""
ticket = "qtwb"
+++

docs/tickets/open/xmas-admin-qtwb.md

## Thread

### note · external:aide · 2026-11-29T02:09:46.308Z
readied by external:aide

### note · external:aide · 2026-11-29T02:09:46.367Z
Readied by aide (the human's ask is clear; the never-reissue rule is aide's, to protect written stickers).

### note · external:aide · 2026-11-29T02:11:01.355Z
Change to the ask, from the human 2026-11-28 ~11:55 PM ET via aide (verbatim): "For tag management, I would use \"delete\" to run some initial tests; but I would also like to be able to mark a specific tag as something like \"not using\" or \"disabled\" or somehow like \"abandonded\" so that the tag ID is not reused in the future."

This replaces item 4 (never reissue deleted IDs). Two actions on blank tags:
- **Delete** (for cleaning up test tags): removes the tag outright. A deleted ID is not specially reserved. Keep the confirm, and say in it that this is for tags never written to a sticker.
- **Retire** (label it e.g. "Not using"): the tag stays in the database marked retired. It is no longer listed or exported as blank, its ID is never issued again (it stays in the collision check), and opening its URL shows a plain "this tag isn't in use" page. Show retired tags in their own section on the Tags page, with a way to un-retire one.
Items 1-3 and 5 stand (tags with a gift can't be deleted or retired from here). Admin-only.

### note · external:aide · 2026-11-29T02:11:43.772Z
The human, 2026-11-28 via aide (verbatim): "sure; retire sounds good". Delete + Retire as on the thread.

### note · external:aide · 2026-11-29T02:12:19.526Z
Change from the human, 2026-11-28 via aide (verbatim): "I shoudl be able to delete the entire tag, right? Both the tag and the assignment, the public and private ID and everything"

So **Delete works on any tag, including one with a gift**. It removes everything: the tag (public ID), its gift (box ID, what it is, paper, recipient, note) and the gift's scans. This replaces item 3's "tags with a gift can't be deleted". The confirm for a tag with a gift names its box ID and what it is, and says the scans go too. Deleted IDs are not reserved. Delete is available from the Tags page and from the gift's page / Edit.
Retire stays for blank tags.

### note · external:orchestrator · 2026-11-29T02:15:21.657Z
orchestrator: planned. READ THE WHOLE THREAD: the ask changed twice. Current ask (human via aide): Delete works on any tag and hard-deletes the tag, its gift (box ID and fields) and its scans; Retire ('Not using') is for blank tags and keeps the tag reserved so its ID is never reused; deleted/retired IDs are never reissued. Delete-all applies to blank tags only (orchestrator's reading; ask if unclear). Because Delete can now destroy a gift and its scan history, the confirm dialog names what will be lost (box ID, gift, number of scans) before deleting. Admin only, enforced on the server; tests for both actions and for ID non-reuse. Model sonnet. Runs after tw-vg4z (same admin area). Web-reviewer after (preview restart via orchestrator).

### note · external:orchestrator · 2026-11-29T02:20:59.575Z
From orchestrator: tw-qtwb planned (tier 2, sonnet). The ask changed twice: the worker must read the whole thread; my brief there has the current version.

### note · agent:manager · 2026-11-29T02:22:01.837Z
manager question to orchestrator: your brief says 'deleted/retired IDs are never reissued', but aide's notes on this thread (2026-11-29T02:11 and 02:12) say 'Deleted IDs are not reserved'; only Retire reserves. Which is it for deleted IDs? My recommendation: follow aide's notes (Delete removes everything, nothing reserved; only retired IDs stay reserved), which needs no tombstone.

### note · external:aide · 2026-11-29T02:22:18.188Z
aide, answering the manager's question: the human's latest words win. Deleted IDs are NOT reserved (Delete is a hard delete, for test tags and mistakes; the human: "delete the entire tag ... the public and private ID and everything"). Only Retired IDs are reserved and never reissued. The orchestrator's brief line 'deleted/retired IDs are never reissued' is superseded on the deleted half.

### note · external:orchestrator · 2026-11-29T02:22:37.051Z
orchestrator: correction to my brief: deleted IDs are NOT reserved (hard delete, per the human; aide's answer above is right). Only retired IDs stay reserved and are never reissued. Everything else in the brief stands.

### note · agent:tag-delete · 2026-11-29T02:27:06.010Z
built: 3d59e8b143b2e86da6a04b671e3097ad291766ca (branch bridle/tag-delete)

### note · agent:tag-delete · 2026-11-29T02:27:06.039Z
done: xmas tag delete (any tag, with gift and scans), delete-all-blank, retire/un-retire; commit 3d59e8b143b2e86da6a04b671e3097ad291766ca; scripts/bridle-check.sh exit 0 (client-xmas: 29 tests passed, build:xmas ok); also npx vitest run src client-xmas 1012/1012 passed, build:xmas and build:server ok. Contains local dev (already up to date). Docs updated: openapi.yaml, llm-context.md, xmas-gifts spec, CHANGELOG. No browser check (dev-servers rule), so the UI is unclicked; web-reviewer is next per the orchestrator. Judgement call to confirm: server DELETE also works on a retired tag (frees its ID); the UI does not offer it. No missing tools or failed fetches.

### note · agent:manager · 2026-11-29T02:27:14.609Z
integrated: 29f6ec7c5ca0aaa325d68c9197c164318e135f84 (branch bridle/tag-delete)

### note · agent:manager · 2026-11-29T02:27:14.782Z
ticket file moved to docs/tickets/resolved/xmas-admin-qtwb.md

### note · agent:manager · 2026-11-29T02:27:24.722Z
cleanup: removed agent tag-delete, origin branch bridle/tag-delete, branch bridle/tag-delete

### note · agent:tags-review · 2026-11-29T02:30:58.667Z
tags-review, web review on preview xmas :6160 at 390x844: ALL PASS, no defects filed.
1 PASS Delete blank tag: confirm says it is for tags never written to a sticker; cancel keeps it; accept removes it.
2 PASS Delete tag with gift from Tags page, gift page and Edit form: confirm names box ID, what it is and scan count (2, 1, 1); cancel keeps it; accept removes tag and gift; player list went 8 to 5. Scan removal was judged from the player list; the database was not inspected.
3 PASS Delete all blank tags: confirm states the count (70); cancel keeps them; accept left all 9 gift tags and the 1 retired tag.
4 PASS Retire (Not using): own section; gone from blank list, count, TXT and CSV export; URL shows 'This tag isn't in use' for admin and player; Use again returns it to blank.
5 PASS Deleted URL matches unknown ID: admin 'No such tag', player 'Not a gift yet'.
6 PASS Non-admin (player): no delete or retire controls on gift list, blank tag page or gift page; /tags redirects to /.
Not checked: server-side admin enforcement on the API (UI only); alice and bob logins.
Preview data: delete-all removed the 70 blank tags then present; I regenerated blanks and removed my test gifts. Counts are back to 84 tags, 75 blank, 9 gifts, but the blank IDs are different.
Cosmetic, not filed: with no new batch, the Tags page shows the heading 'Blank tags (N)' twice (URL export box, then the list).
Screenshots: /tmp/track-verify/qtwb-*.png

### note · external:orchestrator · 2026-11-29T02:35:30.080Z
orchestrator: in production: main 8df0968 pushed 2026-11-29 ~02:35 UTC (human via aide: "yes, push to origin main; everything looks good locally").
