---
id: tw-u5pn
title: "Xmas player theme: build a few color themes the admin can switch between, CRT green + muted red first"
kind: feature
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T22:58:55Z
---

The human, 2026-12-05 via aide (verbatim): "I actually do want to change the theme. I don't know how hard that's going to be, but I don't like the color theme currently. I'd be happy with a few options on the color theme. We could do a Christmas kind of theme. I would probably also think about an old-fashioned green letters kind of theme. I'm partial to that, but maybe we could mix that old CRT green letters theme with some red for Christmas, but not a very bright red. We should just work out the theme for all the elements on this site. I don't care so much what the admin view looks like. That doesn't matter, but for the users, that's the side that should be themed."

## The ask

Theme the player side of client-xmas (My gifts, the scan/gift page including the broken-system page, Word Guess, Connections, Hunt/clues, banners, login as players see it). The admin pages are out of scope.

- Build three themes, switchable by an admin setting so the human can compare them on the preview and pick:
  1. **CRT green with muted red** (the human's favorite direction): phosphor-green text on near-black, a monospace or terminal-style font, with a dark, not bright, Christmas red for accents.
  2. **Pure CRT green**: green-on-black terminal only.
  3. **Christmas**: deep green and dark red, with warm off-white or gold.
- Default to theme 1.
- Theme every player element (buttons, inputs, Word Guess tiles and keyboard, Connections tiles, links, alerts), not just the background. Must stay readable on a phone, with enough contrast, and in reduced-motion mode.
- The broken-system page should fit the chosen theme (its terminal look suits theme 1 and 2).
- Implement as CSS variables or a Tailwind theme so a theme is a small set of values, not a per-page rewrite.
- Show screenshots of the three on a phone-sized screen when done. Check in a browser on a throwaway instance (rule dev-servers).
