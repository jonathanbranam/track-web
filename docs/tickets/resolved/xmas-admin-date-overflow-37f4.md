---
id: tw-37f4
title: "Xmas admin: date and time fields stick out of their box on an iPhone"
kind: fix
created: 2026-12-20
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-20T23:13:45Z
---

## The ask

Filed by advisor xmas for the human, 2026-12-20 about 5:55 PM ET, while they try tw-dzw5 / tw-rc7z on the preview on their iPhone.

### The human's words (verbatim)

> Good overall but these boxes are too wide.

Their screenshot: Settings > Game, the "Fake today (development only)" card (purple border). The "Pretend it is" date field and the "At the time" time field run past the card's right edge, while the text and buttons below fit. A copy is at /tmp/track-verify-rc7z-date.png on dalek.

### Likely cause (advisor's reading)

iOS Safari gives `input type="date"` / `type="time"` an intrinsic minimum width, so a full-width input overflows a narrow parent. The usual fix is `min-w-0` plus `w-full` / `max-w-full` and `box-border` on those inputs (and, if needed, `appearance-none` with an explicit height so the empty time field keeps its size).

### What to build

- Date, time and date-time fields on every admin page fit inside their box at phone width, the same width as the other fields.
- Check every admin page that has such a field, not only Settings > Game (e.g. Passwords, Connections, Snowflake, Clues, Puzzles, Clue tags, Settings > Story, Christmas morning).
- Admin screens only. Players' screens unchanged.

### Done when

- Screenshots at 375 and 390 wide of each page with a date or time field, nothing past its box edge. A WebKit (Safari) browser if the tooling has it, since the overflow is Safari's.
- On dev and the preview, data kept. Production with tw-dzw5 and tw-rc7z on the human's go.
