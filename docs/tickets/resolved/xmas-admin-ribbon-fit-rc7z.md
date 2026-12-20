---
id: tw-rc7z
title: "Xmas admin ribbon: fit both rows on a phone without scrolling sideways"
kind: fix
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T22:44:20Z
---

## The ask

Follow-up to tw-dzw5 (the admin ribbon, on the preview at dev 200d5d4f). Filed by advisor xmas for the human, 2026-12-20 about 5:35 PM ET. Approved for the preview: "Yes fix on preview". Production needs its own go (with tw-dzw5).

### The human's words (verbatim)

> Any way we can compress the rows so it doesn't scroll horizontally?

They sent an iPhone screenshot (about 390 pt wide): the group row shows Presents, Daily games, Hunt, Players, Finale, with Settings off the edge; the page row shows Gifts, Gift tags, Write tags and "Christmas morning" running off the edge. The text is large with wide padding. A copy is at /tmp/track-verify-dzw5-phone.png on dalek.

### What to build (agreed with the human)

1. On a phone width, smaller tab text and tighter padding in both rows. The current tab keeps its underline.
2. Two shorter names: "Daily games" becomes "Games", and "Christmas morning" becomes "Xmas morning". Everything else keeps its tw-dzw5 name.
3. No sideways scrolling: if a row still doesn't fit (e.g. a larger text size on the phone), it wraps onto a second line.

Admin screens only, as tw-dzw5.

### Done when

- Screenshots at 375 and 390 wide of every group's two rows, all tabs visible without scrolling; and one at desktop width.
- On dev and the preview, data kept.
