---
id: tw-2dmz
title: "Xmas: a test player on production who can really play without affecting the family's game"
kind: feature
created: 2026-12-12
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-bsqn, tw-6hwr]
---

## The ask

On hold: a potential ask only. The human prefers to test on the preview; don't build this until they say go.

The human, 2026-12-12 via advisor (verbatim): "If my ask was, maybe: how hard would it be to add a test user to the production site that would not be read-only but would also not affect the family progression through the clues or anything? I think I'm going to try to avoid that. You could save that as a potential ask, but I think I would prefer to try to do everything through the preview side if possible."

### What it would be

A test player on production who can really scan, guess and answer (View As is read-only), with no effect on the family's game.

### What advisor found (code read, nothing tried)

- The players are whoever `listFamily()` returns (the "Branams" group minus user 1). Adding a test account to that group would make it a full player, so it is not a way to do this.
- The test player would have to be left out of: shared progress and the puzzle start, the leaderboard and who found a present first, "Cracked by" / "Solved by", sharing solves with the family from the share date, gift recipients, the flickering names on the broken-system page, and family-wide unlocks.
- Guesses by the test player should not lock a word or grid against editing (409 today once anyone has guessed).
- Open questions for the human: may the test player play in Pre-launch and ahead of release dates? Is a "reset my test progress" button wanted?
