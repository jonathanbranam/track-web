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
resolved: 2026-12-19T22:49:44Z
---

## The ask

Connecting another browser as the GIFTNET Terminal must not stop the one on the TV. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> Also, question: can only one login be in the terminal at once? I don't like that because that means if I try to test the terminal on my laptop, then it is going to revoke the token on the TV?

Offered a ticket to allow several at once, or the preview link as it is:

> Just allow several yes

On having to set up the TV again, and a pairing code offered by the advisor:

> I just don't want to log in on the TV again. It's super annoying to type my password.

> I really only need a pairing code for the terminal, I think.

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
- **A pairing code, for the Terminal only**, so nobody types a password on a TV:
  - `/terminal` on a browser with no pass, signed in or not, shows a short code in large letters and "On your phone: System, GIFTNET Terminal, Connect a screen". 6 characters with no look-alikes (no 0, O, 1, I, L), good for 10 minutes and for one use; then a new one shows by itself.
  - The admin types it on System under "Connect a screen" (any case, spaces ignored). Within about 5 seconds that screen turns into the board.
  - What the screen gets is exactly the display pass of today: it reads the Terminal's one route and nothing else. It is never a login or a session.
  - Only the admin, with a session cookie, can approve a code. The screen that asked proves itself with its own secret, not with the code, so someone who only reads the code off the TV can't collect the pass. Waiting codes live in memory, capped in number and limited per address, as anyone can open the page. The page says nothing about the family or the games before it is connected.
  - A disconnected Terminal goes back to showing a code.
  - "Use this browser as the GIFTNET Terminal" stays as it is.
- Update `openapi.yaml` and the spec ("GIFTNET Terminal": "At most one Terminal is connected", and the scenario where an earlier Terminal stops).

### Done when

- Server tests: two connected and both served; disconnecting one leaves the other; the migration keeps an existing pass working; a code works once and not after 10 minutes; the code without the screen's secret gets no pass; a player or an API token can't approve one; a paired pass is refused on every other route.
- A browser check with two Terminals, one of them paired by code, and the admin's list; screenshots of the code at 1920x1080 and of System at phone width.
- On dev and the preview; back up the preview database before its restart, data kept. To production on the human's go, after a backup of the live site.

Order: tw-twq8, then this, then tw-xjg4, unless they can run at the same time (the human, 2026-12-19: "the bigger takeover should come last if they can't run at the same time"). tw-xjg4 is wanted live by Sunday evening.
