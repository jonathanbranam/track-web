---
id: tw-bsqn
title: "Xmas admin: a game-phase switch so players see only the pre-launch site until the admin turns things on"
kind: feature
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T22:48:58Z
---

The human, 2026-12-05 via aide (verbatim): "I guess what I saw on the preview site was the active site: there were games and clues and stuff, and none of that should be live until the 10th or until I flip a switch. ... the admin site should be able to set the state of the game in some way based on some of the things we've discussed. What I would expect currently is that the game would be in a broken-down state with no clues yet, no functionality yet. The users would just see the glitchy present page and a count of how many gifts they've scanned. I think that might be it. Maybe the family progress, like the family leaderboard on scanned gifts, that might be fun, but that's kind of all I would expect so far. ... I don't mind that the preview site is showing the further-along state of the game. I just want to be able to toggle that on and off so I can see what it would look like today for a user in the development site (compared to what it's going to look like after we toggle certain things on)."

## The ask

An admin setting for the game's state, on the admin System screen (or similar), that gates what players see. Keep it simple: a few named phases or a small set of on/off switches, whichever is clearer to the admin.

- **Pre-launch (the default on production now):** players see only the broken-system gift page after a scan, My gifts with their scanned count, and (if cheap) a family leaderboard of gifts scanned. No Word Guess, no Connections, no Hunt/clues, no "new since last visit" banner about games, no links to any of them, and their API routes refuse players too (not just hidden links).
- **Later states:** turn on the games and clues (Word Guess, Connections, Hunt/clue steps). Their own per-day release dates and unlocks still apply once on.
- The admin always sees everything, but View As shows exactly what that player sees in the current state.
- The preview can be switched freely, so the human can compare today's view with later states.
- Check at iPhone width in a browser on a throwaway instance (rule dev-servers).

Needed before the human shows the site to the family (~2026-12-10).
