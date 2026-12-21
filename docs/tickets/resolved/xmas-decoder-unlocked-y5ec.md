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
resolved: 2026-12-21T13:02:57Z
---

## The ask

Found by the human while testing on 2026-12-21, the day the Decoder is in use: "after solving the third game for the day, there's no indication that the decoder is unlocked, that anything has occurred, or any way to see how to use it."

The human saw the design below and asked for one change, made in step 3: "the decoder can be just slightly more vague in explaining how it works".

## Cause (read in the code)

The only link to `/decoder` is a card on the Clues and puzzles page (`client-xmas/src/game/GamePage.tsx`, from `getDecoder`). The game pages, Home and the banner (`words/NewBanner.tsx`) say nothing, and `decoder/DecoderPage.tsx` says only "Get a card ready, then start the camera."

## Agreed design

1. **On the game just solved.** When a solve opens the Decoder, that game's page (password, Connections or Snowflake, whichever was last) shows a loud box at once, with no reload: "ELF: You repaired my Decoder!" and a button "Open the Decoder". Coming back to a solved 12/21 game shows it too.
2. **On Home.** While the Decoder is open to the player, a clear "ELF's Decoder" button near the top.
3. **A hint of how to use it, slightly vague.** On the Decoder page before the camera starts: "ELF: You repaired my Decoder! Now we can use it to unscramble Rudy's codes. Find a scrambled clue and point your camera at it, and I'll see what I can make out."
4. **No player text mentions cards.** The human: "don't mention the cards, something like: You repaired my Decoder! Now we can use it to unscramble (images or codes maybe?). Find a scrambled clue and point your camera at it." So also reword the link on Clues and puzzles ("Rudy scrambled the cards...") and the camera page's lines ("Get a card ready", "Show me a card. Hold it flat, in good light."): say "scrambled clue". Don't say how many there are or that a letter appears.

### Exact wording

Use this text as written.

| Where | Text |
|---|---|
| Box on the solved game | "ELF: You repaired my Decoder!" Button: "Open the Decoder" |
| Button on Home | "ELF's Decoder" |
| Link on Clues and puzzles | "ELF's Decoder". Under it: "ELF: Find a scrambled clue and point your camera at it." |
| Decoder page, before the camera starts | "ELF: You repaired my Decoder! Now we can use it to unscramble Rudy's codes. Find a scrambled clue and point your camera at it, and I'll see what I can make out." Button: "Start the camera" (as now) |
| Camera starting | "ELF: Warming up the decoder..." (as now) |
| Camera on, nothing found | "ELF: Show me a scrambled clue. Hold it flat, in good light." |
| Camera on, clue found | "ELF: Got it!" (as now) |

The camera problem messages stay as they are.

### It goes away once the puzzle is solved

The human: "when this puzzle is solved, all of this should disappear from the UI and the clues should sort under "solved clues" right?"

Today the Decoder stays open forever: `isOpen` in `src/routes/xmasDecoder.ts` checks only the three games. Wanted: once this player has solved the story puzzle that uses it (puzzle 4, "Rudy's Code"), `GET /api/xmas/decoder` answers `{ open: false }` for them, so the box, the Home button and the link all go and `/decoder` goes home. Per player: others who have not solved it keep theirs. The admin always has it; View As shows what that player has.

Don't hardcode the puzzle's ID (it differs between preview and production). Suggested: closed when the 12/21 games' clues are all in `moved` from `clueSorting` (`src/utils/xmasMysteries.ts`). If they are linked to no puzzle, it stays open.

The clues need no code: linked clues already move to Solved puzzles.

The link on Clues and puzzles stays until then. Before the Decoder opens, a player still sees nothing of it. Use the existing `GET /api/xmas/decoder`: no new tracking, no migration. The page never lists the letters or says what they make.

## Done when

- Tests or a browser check at phone width: solving the third game shows the box without a reload, with each of the three kinds solved last; two of three shows nothing.
- Home shows the button only when the Decoder is open to that player; View As shows what that player has.
- Tests: after a player solves the puzzle the Decoder is closed to them and still open to a player who has not; linked to no puzzle, it stays open.
- The xmas-gifts spec (Decoder) and changelog are updated.
