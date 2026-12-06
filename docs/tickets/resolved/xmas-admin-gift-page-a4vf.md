---
id: tw-a4vf
title: "Xmas admin gift page: Edit then Scan at the top, other buttons below"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T21:08:01Z
---

## The ask

The human, 2026-12-06 ~4:00 PM ET (verbatim):

> "Scan" is now below the fold on my phone; make the order Edit then Scan; I rarely/never use the other buttons;

On the admin gift page (`client-xmas/src/admin/GiftDetail.tsx` + `TagPanel.tsx`), for a gift that isn't retired:

1. **Edit** first.
2. **Scan** next: for a gift with no tag, the "Link a tag" block ("Scan tag now" plus the type-the-ID row from tw-tpq6) comes directly under Edit. For a tagged gift, the collapsed "Replace tag" toggle sits in the same place.
3. Then everything else, in the current order: Clue in this present, Retire present, Delete.

So that both are above the fold on a phone (390x844), put the Edit + Scan group **above** the details list (What it is / Status / ... / scan history), not after it. The status dropdown keeps working where it is. Aide chose this placement because the complaint is the fold; the human can say to keep them below the details.

Browser-check at 390x844 for an untagged gift (Edit and Scan tag now both visible without scrolling) and a tagged one.
