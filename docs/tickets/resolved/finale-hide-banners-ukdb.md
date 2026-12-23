---
id: tw-ukdb
title: "Finale: hide the other banners on players' phones while it is on"
kind: fix
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T17:36:59Z
---

## The ask

The human via advisor finale (notes), 2026-12-23 9:58 AM ET: "when running the finale on player's phones, non-finale related banners should be hidden. I don't think we have any finale-related banners do we? The simplest might be to hide all banners when in the finale."

Due today, with or right after tw-dta9; small.

- While the finale is on, a player sees no `NewBanner` box (unlocked presents, answers waiting, new clues, new games) on any page, `/play` included.
- Keep one: "The finale is on! Tap to play." (`FinaleBanner`). It shows only on the other pages, never on `/play`, and brings a player who wandered off back.
- They go within the usual poll (about 10 seconds) once the finale is turned on, without a reload, and come back when it is turned off. No flash of a banner when `/play` is opened.
- With the finale off, nothing changes.

Where: `PlayBanner` and `Banner` in `client-xmas/src/App.tsx`; `PlayBanner` already polls `getPhase()`.
