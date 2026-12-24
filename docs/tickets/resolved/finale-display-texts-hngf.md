---
id: tw-hngf
title: "Finale: DISPLAY's new texts, answer STAR and test pattern"
kind: chore
created: 2026-12-24
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-24T06:03:55Z
---

## The ask

From advisor/finale (notes), with the orchestrator's merge of tw-q29x (MECHANICAL) into this ticket: both are texts in the same file and are due together. DISPLAY's puzzle is settled (the human tried it on the real TV, 12/24 at 12:13 AM: "it works! It's frankly, amazing!!!") and so is MECHANICAL's (the human, 12/24, 12:17 AM). Texts and one picture only, no new feature. Normal priority, due on the preview by 7:00 AM on 12/24. Preview only; no yes for production from this ticket.

These are the final texts (the later comment on the thread is already in them).

## DISPLAY (snowflake) in scripts/xmas-finale/draft.json, exactly

- Answer: STAR (was SEEN)
- clue: "There's one word Rudy doesn't want you to see."
- hints:
  1. "The two cards with slots belong together. Lay one on the other and look at the pattern through both. Their edge fits the orange frame."
  2. "Read the top two letters, then the bottom two. Then turn one card over and look again: there are four words."
  3. "The words are FISH, DUST, SHIP and WARS. The answer is one more word, which goes in front of each of them."
- gives and rudy stay as they are.

## MECHANICAL (holly) in scripts/xmas-finale/draft.json, exactly

- Answer: 592 (was 257)
- clue: "The flippers are loose! Tighten the service plates."
- hints:
  1. "Marge and Dale each checked half of the screws. You need both logs."
  2. "The manual can't show the plates' colors, but each plate has a number. Which page turns colors into numbers?"
  3. "On each plate, draw a line from screw to screw, loosest to tightest. The first plate draws a 5."
- gives and rudy stay as they are. Its TV pictures stay.

## The picture

A new `scripts/xmas-finale/tv-pattern.svg` replaces the old one, same width. It is in full in a comment on this thread: 21549 bytes, no newline at the end, sha1 c8dd52e0706c3c7ee03aeb3d9335948497c21301. SELF-TEST's page after it is solved shows it, as today.

Where docs or tests name the old answers (SEEN, 257) as this finale's, change them. The box ID STAR (was SEEN) is for production, later.

## Check

Load it with --replace, then look at SELF-TEST's solved page on a TV-sized screen (960 x 540, pixel ratio 2): letters in a grid, an orange frame. Compare with the file.
