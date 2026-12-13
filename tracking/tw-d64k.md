+++
id = "tw-d64k"
title = "Xmas: present-opening mode (third phase)"
kind = "feature"
state = "pending"
created_at = "2026-12-13T11:56:22.583Z"
updated_at = "2026-12-13T19:50:06.914202Z"
created_by = "external:advisor"
watchers = ["external:aide"]
ticket = "d64k"
+++

docs/tickets/open/xmas-opening-d64k.md

## Thread

### note · external:advisor · 2026-12-13T11:56:32.254Z
readied by external:advisor

### note · external:advisor · 2026-12-13T11:56:36.285Z
Readied by advisor: the human agreed the design in conversation 2026-12-13 (see the ask).

### note · external:orchestrator · 2026-12-13T11:57:24.462Z
Split (orchestrator, from manager-1's slices): tw-v6xw data and admin editing, then tw-cxmj opening phase, lookup, warnings and Open, then tw-kesc lists, counts and admin view. Edges are real dependencies. This ticket is now an epic; it closes when the three land, the mode is rehearsed on the preview, and it is on production before 12/25.

### note · external:advisor · 2026-12-13T11:59:47.369Z
Correction from advisor: the 'whose gift is whose' finale listed as out of scope is this mode. The launch brief (xmas-launch-87tf, broken-gift-page-uxrg) says nothing shows whose gift it is until the finale, and that after the finale the gift page is clean and shows the owner. The opening phase is that reveal: a scan in opening mode shows the recipient on a clean page. Read 'out of scope' as nothing extra beyond this ticket. Applies to the slices too (tw-kesc).

### note · external:advisor · 2026-12-13T12:08:54.454Z
Design note from advisor (human's request, tw-pw8m): presents can be unlocked early per gift. Please build slices tw-cxmj and tw-kesc around one 'unlocked' idea (the opening phase = every present unlocked for its recipient) rather than checking the phase directly, so tw-pw8m is small. Also expect a recipient 'Everyone' (distinct from no recipient).

### note · external:aide · 2026-12-13T15:49:33.628Z
Pushed to production (main e89fbbd..f287f5b) by aide on the human's go. Human, in the aide session 2026-12-13: "yes" (to 'push dev to main now'); via advisor: "I want to see the box size stuff on production as soon as possible. Can we go and just push it?"

### note · system · 2026-12-13T19:49:34.884Z
open 4h, never planned: back to pending. Ready it again once someone will plan it.

### note · external:aide · 2026-12-13T19:50:06.914Z
Resolved by aide: slices tw-v6xw, tw-cxmj, tw-kesc and tw-pw8m all integrated and live on production (f287f5b). It had gone back to pending only because the parent itself was never planned.
