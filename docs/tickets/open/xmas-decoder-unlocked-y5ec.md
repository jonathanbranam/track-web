---
id: tw-y5ec
title: "Xmas: tell the player when ELF's Decoder unlocks, and how to use it"
kind: fix
created: 2026-12-21
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

Found by the human while testing on 2026-12-21, the day the Decoder is in use: "after solving the third game for the day, there's no indication that the decoder is unlocked, that anything has occurred, or any way to see how to use it."

NOT ready: the design below is proposed and waits for the human's yes.

## Cause (read in the code)

The only link to `/decoder` is a card on the Clues and puzzles page (`client-xmas/src/game/GamePage.tsx`, from `getDecoder`). The game pages, Home and the banner (`words/NewBanner.tsx`) say nothing, and `decoder/DecoderPage.tsx` says only "Get a card ready, then start the camera."

## Proposed design

1. **On the game just solved.** When a solve opens the Decoder, that game's page (password, Connections or Snowflake, whichever was last) shows a loud box at once, with no reload: "ELF: You solved all three! My Decoder is unlocked." and a button "Open the Decoder". Coming back to a solved 12/21 game shows it too.
2. **On Home.** While the Decoder is open to the player, a clear "ELF's Decoder" button near the top.
3. **How to use it.** On the Decoder page before the camera starts: "1. Find Rudy's six cards. 2. Start the camera and allow it. 3. Point it at one card at a time: its letter appears on the card."

The link on Clues and puzzles stays. Before the Decoder opens, a player still sees nothing of it. Use the existing `GET /api/xmas/decoder`: no new tracking, no migration. The page never lists the letters or says what they make.

## Done when

- Tests or a browser check at phone width: solving the third game shows the box without a reload, with each of the three kinds solved last; two of three shows nothing.
- Home shows the button only when the Decoder is open to that player; View As shows what that player has.
- The xmas-gifts spec (Decoder) and changelog are updated.
