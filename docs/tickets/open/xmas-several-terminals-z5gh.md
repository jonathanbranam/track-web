---
id: tw-z5gh
title: "Xmas: allow several GIFTNET Terminals at once"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-twq8]
---

## The ask

Connecting another browser as the GIFTNET Terminal must not stop the one on the TV. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> Also, question: can only one login be in the terminal at once? I don't like that because that means if I try to test the terminal on my laptop, then it is going to revoke the token on the TV?

Offered a ticket to allow several at once, or the preview link as it is:

> Just allow several yes

### Today

`xmas_terminal` holds one row (`CHECK (id = 1)`); `savePass` overwrites it, so the Terminal connected before stops. The System screen (`client-xmas/src/admin/TerminalSetting.tsx`) says so.

### What to build

- Several Terminals at once, each with its own pass (still only hashes stored, still display only). Connecting one leaves the others alone.
- A migration to a table of many rows that **keeps the pass there now**: the TV must stay connected through the release with nobody touching it.
- On System: a list of the connected Terminals, each with when it was connected and when it last asked for the board ("Seen just now", "Seen Dec 19, 5:10 PM"), and its own Disconnect button, so the human can tell the TV from a forgotten laptop. Write the last-seen time at most once a minute per Terminal, not on every 10 second poll.
- Connecting the same browser again may leave its old row in the list: the pass cookie is sent only to `/api/xmas/terminal`, so the server can't tell. Don't widen the cookie for this; the last-seen time shows which row is dead.
- A Terminal not seen for 90 days (the cookie's life) is removed when another connects. No other limit.
- The connect dialog no longer says the connected one will stop. The preview link stays.
- The finale shows on every Terminal. Nothing about its games may depend on there being only one; check, and say so on the thread.
- Update `openapi.yaml` and the spec ("GIFTNET Terminal": "At most one Terminal is connected", and the scenario where an earlier Terminal stops).

### Done when

- Server tests: two connected and both served; disconnecting one leaves the other; the migration keeps an existing pass working.
- A browser check with two Terminals and the admin's list, with screenshots at phone width.
- On dev and the preview; back up the preview database before its restart, data kept. To production on the human's go, after a backup of the live site.

Order: after tw-twq8 and before or after tw-xjg4, as suits; tw-xjg4 has the deadline (live by Sunday evening).
