+++
id = "tw-64fn"
title = "Gift puzzle 4/4: gift management and the tag workflow (gifts before tags, status, write-tags page, link and replace tags)"
kind = "feature"
state = "claimed"
created_at = "2026-12-05T15:31:46.929Z"
updated_at = "2026-12-05T15:49:03.756720Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:gift-tags",
]
ticket = "64fn"
+++

docs/tickets/open/gift-tag-workflow-64fn.md

submitted by external:advisor/gift-puzzle@vesta

Filed by advisor (gift-puzzle) for the human. Site: xmas.branam.us (client-xmas, /api/xmas/*; spec openspec/specs/xmas-gifts/spec.md).

PRIORITY: the human, verbatim: "This is more urgent than anything else because I'm not actually showing the site for another several days. Don't interrupt other work. Don't cancel any other work, but this should be the next highest priority." So: build this next, ahead of the not-yet-started parts of tw-87tf, tw-uxrg and tw-3g92; don't stop work already in progress. The human reviews the first version.

Why: today a gift only exists once a blank tag is scanned. The human wants gifts first (he knows his 30-40 presents before wrapping), tags written in bulk ahead, and linking at wrap time in either order. "I don't want to be forced to always go in a certain order. When I get in a hurry, I might not have time to enter the presents, or I might be entering a new present, wrapping, and doing all this all at once."

## 1. Gifts without a tag
- New gift with no tag: what it is, recipient (optional), status, notes. The box ID is assigned when the gift is created and never changes. Wrapping paper is set later.
- JSON import of a list of gifts: name (what it is), recipient, status (and notes, optional). Human: "Maybe a JSON import, because I can have my advisor or my aide for Notes or somebody create a JSON with all of my gifts." Document the format.

## 2. Status field on gifts
Values, in this order: Not purchased, Ordered, Delivered, In hand (delivered and opened/checked, not wrapped), Wrapped, Under the tree. Human: "We don't need to enforce this ordering of the workflow or anything." Any status can change to any other. Show it on the gifts list, filter by it, edit it in the UI. Human: "Pretty quickly, I'm going to start managing my gifts using this TrackWeb app."

## 3. More gift fields and recipients
- Notes: a free text area on each gift, for any comments.
- Recipients: Jonathan (the admin, user 1; today the family list leaves him out, also in tw-87tf: do it once) and the dogs, Beckett and Lola. The dogs are not users and never log in: recipients only.

## 4. Gifts list
The main ID on each row (the box ID) is a link that opens the gift. Human: "I shouldn't have to click Edit to do that, or I shouldn't have to click the public ID. Just that main ID should be a link."

## 5. Write tags page
A separate, very simple page for writing NFC tags with the NFC Tools iPhone app:
- One big box with the next unwritten tag's URL, a Copy button and a Written button. Nothing else needed.
- Copy puts the URL WITHOUT the protocol on the clipboard (xmas.branam.us/g/abcd): NFC Tools takes https:// separately. Make clipboard copy work on iPhone Safari.
- Written marks the tag written and shows the next one. New IDs are made as needed, so no "generate 80" step first: "Anytime I come back to that page, it should have a new ID, have a new tag ready to be written."
- Also: when the admin scans a written tag that has no gift (his check read), mark it written. "We should be sure that that works that way."
- Track written vs not written per tag.

## 6. Linking a tag to a gift: both directions
A) Gift first:
1. Admin opens a gift from the list, picks the wrapping paper, taps a button like "Scan tag now".
2. That stores a record on the server (not in JavaScript): one system-wide "admin is scanning a tag for gift X", with a timestamp, good for about 30 seconds.
3. He touches the phone to the tag (iPhone background NFC reading opens the URL in Safari, maybe in a new tab, so the state must be on the server).
4. The scanned tag is linked to that gift, after a confirm. The box ID shows large, to write on a sticker for the box.
B) Tag first: scanning a tag with no gift, with nothing armed, asks "Pick a gift or create a new gift?"
- New gift: as today's New present form.
- Pick a gift: list ALL gifts, any status, filter by recipient (all or one). Sort: untagged In hand first, then Delivered, then Ordered, Not purchased (order roughly by status); gifts that already have a tag at the bottom (for fixing mistakes). Then pick the paper, and show the box ID.
Both must always work.

## 7. Failed tags
- Retire a tag on its own, separate from its gift. A retired tag is never issued or linked again, and scanning it does nothing.
- Replace tag on a gift (find it by box ID, then link a new tag by either flow): choose what happens to the old tag: retire (default) or back to the free pool (delete counts as the free pool). Human: "I want to be sure that tag doesn't trigger anything later."

## Notes
- Players still never see box IDs, public IDs, what a gift is, its paper, recipient, status or notes.
- New tables and columns go in the backup (backup.test.ts already enforces this).

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-05T15:31:46.929Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-05T15:33:29.822Z
readied by external:orchestrator

### note · agent:gift-tags · 2026-12-05T15:48:29.109Z
stage A (sections 1-4) committed: 1c72e81 on bridle/gift-tags; vitest src+client-xmas 1033 passed, build:server and build:xmas ok. Continuing with B.

### note · agent:gift-tags · 2026-12-05T15:49:03.756Z
stage B (section 5) committed: 5adbd2e; vitest src+client-xmas 1037 passed, build:server and build:xmas ok. Continuing with C.
