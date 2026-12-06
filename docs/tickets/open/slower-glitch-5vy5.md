---
id: tw-5vy5
title: "Xmas scan page: slow the glitch down (Recipient flicker especially)"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The human, 2026-12-05 ~8:30 PM ET via aide (verbatim):

> the glitch is fine, but it's a little too fast / frenetic. The recipient changes too quickly. Other changes could also be slowed down some. But overall, i like it. thanks!

In `client-xmas/src/player/BrokenSystem.tsx` and `player/broken.css`:

- Recipient flicker: from every 450 ms to about every 1200 ms.
- Everything else about 1.5x slower: the title letter swap (300 ms tick), the CSS title split and panel tear durations (including the stage 2/3 overrides), the stage 3 eye pulse, and the rogue AI typing speed (55 ms/char). Keep the stage 2 reboot pattern as is.
- Keep the look; this is pacing only. Reduced motion behaviour unchanged.
