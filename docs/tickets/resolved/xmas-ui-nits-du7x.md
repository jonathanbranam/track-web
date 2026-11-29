---
id: tw-du7x
title: "Xmas admin: duplicate Blank tags heading; view-as picker crowds Tags link on phone"
kind: bug
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T16:14:41Z
---

## The ask

The human, 2026-11-29 (to aide): "If there are visual UI bugs that need fixing, little light things, put them in a ticket and fix them."

Two cosmetic bugs in client-xmas's admin, seen during the tw-qtwb / tw-6hwr web reviews (2026-11-28):

1. **Duplicate heading**: the Tags page shows the "Blank tags" heading twice. Show it once.
2. **Phone-width crowding**: the admin "view as" picker crowds the Tags link in the header/nav at phone width (~390 px). Lay it out so both are readable and tappable (wrap, shrink or move the picker), without changing desktop layout.

Done when: verified in a browser on a throwaway/preview site at 390 px and desktop width, with screenshots in /tmp/track-verify/ (rule verify-ui-in-a-browser). No server or behaviour changes.
