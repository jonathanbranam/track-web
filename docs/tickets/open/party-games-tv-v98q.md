---
id: tw-v98q
title: "Games: party games on the TV, joined from phones with a code"
kind: explore
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-z5gh]
---

## The ask

An idea for after Christmas, not for now: permanent party games in the style of Jackbox, with the game on the TV and everyone playing on their phone. Filed by advisor xmas for the human, 2026-12-19. Don't ready it: it waits for the human to take it up, and needs a design first.

### The human's words, 2026-12-19 (verbatim)

> Although, generally, adding pairing codes is not a terrible idea because we do have games on here, I could see building out the Jackbox TV thing as well (I don't know) as a permanent game on the site.

Offered to file it as an idea for after Christmas:

> Yeah, let's just do that. Just do something for the terminal screen only for now. That's fine.

### What there is to build on

- The Christmas finale (`client-xmas/src/finale/`, `src/routes/xmasFinalePlay.ts`): games shown on the TV and played from phones.
- tw-z5gh: a screen connects with a short code, with no login on the TV.
- `game_rooms` in the games app's database.

### To work out when it is taken up

- What the family liked and didn't like about the finale.
- Which games, and whether they live in `client-games`, `client-play` or an app of their own.
- Joining a room by code, and whether guests without an account may play.
