---
id: tw-6hwr
title: "Xmas: admin 'view as' a player, to see what a player sees without logging in and out"
kind: feature
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T02:07:07Z
---

## The ask

The human, 2026-11-28 ~10:30 PM ET via aide (verbatim): "I need a way to see what the users see when they scan a tag or interact without going through the hassle of logging in and out. the admin should be able to to this; maybe a query param or cookie that let's me \"view as\" a specific user. must be limited to the admin only."

In client-xmas, the admin (user 1) can switch to **view as** one player and see the player pages exactly as that player would: a gift's page after a scan (`/g/<id>`) and their scanned-gifts page.

- **Admin only, enforced on the server.** The view-as choice (query param or cookie, the worker's pick) is honoured only when the logged-in session is user 1; for anyone else it is ignored. A test proves a non-admin can't use it.
- **Easy to switch:** a picker in the admin UI listing the players (the family: Tiffany, Judah, Sam, Zeal, Esther, Josiah), and a visible banner while viewing as someone, with a one-tap way back to admin.
- **Doesn't change the puzzle's data (aide's default; the human can override):** opening a gift while viewing as a player shows that player's view but **records no scan**, so the admin's checks don't show up in the scan history. The banner says so.
- Scope: xmas only (its API and client); `packages/auth` stays untouched (the xmas scope exception). No change to login or sessions.

Lands on dev; production needs the human's push.

related: tw-cv98, tw-5vph
