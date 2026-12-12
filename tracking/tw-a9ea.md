+++
id = "tw-a9ea"
title = "Xmas Connections: Rudy shuffles now and then, taps ignored while tiles move, label the static tile"
kind = "feature"
state = "pending"
created_at = "2026-12-12T15:36:11.985Z"
updated_at = "2026-12-12T15:36:11.985703Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:advisor/gift-puzzle@vesta"]
+++

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-12, after playing the first grid on the preview.

## The ask

The human, verbatim: "What I'm actually really curious about is this missing word and flicker. I think it would be pretty fun and a new, novel experience for the players if the glitches kind of affect them. A random shuffle shouldn't happen too often. Before a shuffle, the system should ignore taps and mouse clicks, and then after the shuffle, it should ignore them for another maybe 500 ms or so. That way, this happens a lot in modern applications where you start to tap something, and then the app refreshes underneath you while you're starting to tap, and then the tap hits the wrong tile. I would like to prevent that and be better than Spotify is."

For Connections in client-xmas:

1. **Rudy shuffles the grid himself**, now and then, not often. Today only the player's Shuffle button moves tiles.
2. **No tap ever lands on the wrong tile.** Ignore taps and clicks from a moment before the tiles move, while they move, and for about 500 ms after. A press that began before or during that window is ignored even if it is released after it. Apply the same guard whenever tiles move under the player: the Shuffle button (today the order changes at once and tiles stay tappable during the scatter), and when a found group leaves the grid.
3. **The static tile says what to do.** The human saw it and asked whether it was on purpose, so label it (for example TAP TO REPAIR). It stays one random tile that shows its word after a tap.

## Suggested details (the advisor's, not the human's)

- Rudy's shuffle: at most once or twice per grid, never in the first 30 seconds or within a few seconds of a tap, with a line from Rudy so it reads as him and not a bug.
- The player's picked tiles stay picked through any shuffle.
- A glitch never costs a mistake, changes an answer or hides a word for long.
- Reduce Motion: no animation, as today; the guard in 2 still applies.
- A test for 2: a press that starts before a shuffle and ends after it selects nothing.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-12T15:36:11.985Z
submitted by external:advisor/gift-puzzle@vesta
