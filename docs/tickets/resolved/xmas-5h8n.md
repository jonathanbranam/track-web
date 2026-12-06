---
id: tw-5h8n
title: "Xmas: themed 'gift scanned, log in to track it' page for logged-out first scans"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T15:04:01Z
---

## The ask

The human, 2026-12-06 ~9:50 AM ET (verbatim):

> I'd like to have a slightly different treatment for non-logged in users scanning gifts for the first time. this isn't critical but, I was thinking of one of these options:
>
> 1. Users land on a custom page of our own from xmas, with text that says "you've successfully scanned a gift for GIFTNET but need to log in to track it" the page would follow the same glitchy status as the site. It would have a log in button for them to go to the normal login
> 2. or, we could make the standard login page have more explanation of this site. Currently it just says "Xmas: sign in to your account".
>
> This isn't a huge thing, but I think this flavor would be good; it'll be my players first experience with the site. I'm not sure how customizable our standard log in page is or if it is stock from the base site, so whichever of 1 or 2 looks easier i'm happy with.

### Chosen: option 1 (aide, per the human's "whichever looks easier")

The shared `@repo/auth` `LoginPage` takes only `appName` and `appIcon`, and every app uses it, so option 2 would mean changing the shared package. Option 1 stays inside `client-xmas`:

- When someone who isn't logged in opens a gift scan URL, show a new xmas page in the player theme (CRT look, same glitch styling as the scan page) instead of going straight to `/login`. Text along the lines of: "You've successfully scanned a gift for GIFTNET but need to log in to track it."
- A "Log in" button goes to the normal `/login`.
- Keep the current behaviour that remembers the gift path (`rememberGiftPath`), so after login the player returns to the gift and the scan gets recorded as it does today.
- Only gift scan URLs get this page. Other logged-out visits still go straight to `/login`.
- Needs a real-phone check by the human: it's the players' first look at the site.
