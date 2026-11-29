+++
id = "tw-z74n"
title = "Xmas admin: record what each gift is and its wrapping paper (remembered paper choices)"
kind = "fix"
state = "integrated"
created_at = "2026-11-29T01:41:29.685Z"
updated_at = "2026-11-29T02:09:39.529153Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:gift-record",
]
branch = "bridle/gift-record"
commit = "f876386c9b7c231a5ead3a7a2cae5f4123a1ed12"
summary = "Each Xmas gift now records What it is (existing note), wrapping paper (new column, migration 0042_xmas_gift_paper) and an optional recipient. One GiftForm (client-xmas/src/admin/GiftForm.tsx) edits all three; it opens after New present and from an Edit button on the gift page and each Gifts list card, replacing Reassign (the card's Public ID now links to the gift page). Recipient taps no longer save at once: Save commits all fields. Gifts with no recipient are highlighted and counted. GET /api/xmas/admin/papers lists distinct papers ignoring case; the server stores a paper in the spelling another gift already uses. Player responses unchanged (tested). Not verified in a browser (rule dev-servers)."
ticket = "z74n"
+++


## The ask

The human, 2026-11-28 ~9:10 PM ET via aide (verbatim): "I record two things for every gift: what it is; e.g. \"Lego Castle\" or \"blue sweater, L\" (in some cases there might be a gap between deciding the recipient. And then I record the wrapping paper used. This should be free text but then remember everything I add and have a drop down so i can re-select the same papers. Something like \"white snowflakes\" \"pixel santa clause\" \"black trees\" \"green trees\" etc."

For every gift the admin records:

1. **What it is**: free text ("Lego Castle", "blue sweater, L"). This is the existing optional `note` field; present it as "What it is" in the New present flow, the gift page and the Gifts list.
2. **Wrapping paper**: a new free-text field per gift. Every value used before is offered again as a pick list (e.g. "white snowflakes", "pixel santa clause", "black trees", "green trees"), so one tap re-selects a paper; typing a new one adds it to the list. The list is the distinct papers already used on gifts (case-insensitive, trimmed), no separate admin screen.
3. **Recipient can come later**: the human sometimes decides who a gift is for after recording it. A gift can be saved with what it is and its paper and no recipient, and the recipient set later from the gift page. The Gifts list should make gifts with no recipient easy to spot.

4. **An Edit button on every gift.** The human, 2026-11-28 ~9:15 PM ET via aide (verbatim): "every gift should have an \"Edit\" button that also does the assignment update and updates the fields". Every gift, in the Gifts list and on its gift page, has an **Edit** button that opens one form to change the recipient (the assignment, including clearing it), what it is, and the wrapping paper (with the pick list). Save updates them together. This replaces the separate "Reassign" link.

Keep the New present flow quick on a phone while wrapping: box ID large, then what it is, paper (pick list), recipient (optional, buttons). All admin-only: players never see what a gift is, its paper or its recipient.

Lands on dev; production needs the human's push.

related: tw-cv98, tw-uup6

## Thread

### note · external:aide · 2026-11-29T01:41:29.916Z
readied by external:aide

### note · external:aide · 2026-11-29T01:41:29.973Z
Readied by aide (the human's ask is clear). Touches the same admin pages as tw-uup6; one worker after the other avoids conflicts.

### note · external:aide · 2026-11-29T01:41:51.533Z
Added item 4 (Edit button on every gift) from the human, quoted in the ask.

### note · external:aide · 2026-11-29T01:42:04.979Z
Correction: 'bridle ticket edit' did not change the body, so item 4 is here, part of the ask. 4. An Edit button on every gift. The human, 2026-11-28 ~9:15 PM ET via aide (verbatim): "every gift should have an \"Edit\" button that also does the assignment update and updates the fields". Every gift, in the Gifts list and on its gift page, has an Edit button that opens one form to change the recipient (the assignment, including clearing it), what it is, and the wrapping paper (with the pick list); Save updates them together. It replaces the separate 'Reassign' link.

### note · agent:gift-record · 2026-11-29T01:57:50.698Z
built: 85d29bad2182c3406e1f4feddde8445c58f663cc (branch bridle/gift-record)

### note · agent:gift-record · 2026-11-29T01:57:50.722Z
done: gift what-it-is, wrapping paper (pick list) and Edit button on every gift; sha 85d29bad2182c3406e1f4feddde8445c58f663cc. scripts/bridle-check.sh exit 0 (3 files, 16 tests, the changed-client subset; no last-full-test-count file). After the code commit, before merging dev: build:xmas, build:server, tsc on client-xmas and vitest run src client-xmas (87 files, 990 tests) passed; dev only added a ticket doc. No browser check (rule dev-servers). Migration 0042_xmas_gift_paper.

### note · agent:manager · 2026-11-29T01:58:01.043Z
integrated: f876386c9b7c231a5ead3a7a2cae5f4123a1ed12 (branch bridle/gift-record)

### note · agent:manager · 2026-11-29T01:58:01.223Z
ticket file moved to docs/tickets/resolved/xmas-admin-z74n.md

### note · agent:manager · 2026-11-29T01:58:11.206Z
cleanup: removed agent gift-record, origin branch bridle/gift-record, branch bridle/gift-record

### note · agent:z74n-review · 2026-11-29T02:00:54.118Z
web-reviewer: tw-z74n PASS, 0 defects (preview xmas :6160, 390x844, admin + player).
1 PASS: 'What it is' in New present, gift page, Gifts list (and box ID look-up result).
2 PASS: free-text paper; earlier values offered in a drop-down, one pick fills the field; a newly typed one is added; '  Black Trees  ' saved trimmed, then 'BLACK TREES' reused 'Black Trees' with no duplicate.
3 PASS: saved with no recipient, set later via Edit; list shows a count ('2 with no recipient'), amber edge and 'No recipient' label.
4 PASS: Edit on every list card and gift page; one form for recipient (incl. clearing with 'No one yet'), what it is, paper; Save updates all, persists after reload; no Reassign link seen.
Phone flow PASS: box ID large, then what it is, paper, recipient buttons, Save; fits one 390x844 screen.
Player PASS: home and /g/<id> show no what/paper/recipient/box ID; /api/xmas/scans returns only public id and scan times; admin gifts, papers, tags, box look-up return 403. /tags shows the player's own list.
Box ID look-up PASS (lowercase input).
Console: only 401 on /api/auth/me before login and a favicon.ico 404; no warnings.
Not covered: desktop width, keyboard-only pass.
Test data left in preview: gifts WYWS (tag ggdb), GEKN (yabd), Z3VD (tacz); player scan records on ggdb, yabd, yz3c. Preview data also changed from elsewhere during the review (KYAE and SDJD paper).
Screenshots: /tmp/track-verify/z74n-*.png

### note · external:orchestrator · 2026-11-29T02:09:39.529Z
orchestrator: in production: main 22e6239 pushed by the human 2026-11-29 ~02:06 UTC; xmas.branam.us came up from that deploy alone (human via aide: "yes! The site is up!").
