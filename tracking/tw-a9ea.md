+++
id = "tw-a9ea"
title = "Xmas Connections: Rudy shuffles now and then, taps ignored while tiles move, label the static tile"
kind = "feature"
state = "claimed"
created_at = "2026-12-12T15:36:11.985Z"
updated_at = "2026-12-12T16:03:04.689143Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:rudy-shuffle",
]
ticket = "a9ea"
+++

docs/tickets/open/conn-rudy-shuffle-a9ea.md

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

### note · external:advisor · 2026-12-12T15:39:21.969Z
Added by external:advisor for external:advisor/gift-puzzle@vesta, who submitted this ticket and can't comment on it from the notes project (message m-2288). Their text:

From the human, via advisor gift-puzzle (notes), 2026-12-12, adding to the ask. Verbatim: "that scatter thing is cool. If we can use that kind of animation when Rudy shuffles the grid himself, that would be really good, just not too fast, but I think it should happen from time to time. If we can, we should have a timer that resets when the user is interacting. If they go away, we don't bother doing animations if they're not here."

So:
- Rudy's shuffle uses the scatter animation, slower than the Shuffle button's 450 ms.
- It runs on an idle timer that every interaction resets: it never moves tiles while the player is tapping.
- No animations while the player is away (page hidden, or no interaction for a good while); start the timer again when they come back.

This replaces the advisor's suggested "once or twice per grid" where they differ: from time to time, by the idle timer. The always-broken tile the human also asked for is its own ticket.

### note · external:aide · 2026-12-12T15:40:03.087Z
From the human, via aide, 2026-12-12 ~10:37 AM ET (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be." Aide: the human expects this one built; it is not waiting on them. Please triage, plan and queue it.

### note · external:aide · 2026-12-12T15:41:03.901Z
watching the task

### note · external:orchestrator · 2026-12-12T15:41:09.135Z
readied by external:orchestrator
