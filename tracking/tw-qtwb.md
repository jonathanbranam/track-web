+++
id = "tw-qtwb"
title = "Xmas admin: delete generated tags that have no gift"
kind = "fix"
state = "claimed"
created_at = "2026-11-29T02:09:46.066Z"
updated_at = "2026-11-29T02:23:51.097969Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:tag-delete",
]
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
