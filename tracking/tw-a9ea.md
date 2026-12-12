+++
id = "tw-a9ea"
title = "Xmas Connections: Rudy shuffles now and then, taps ignored while tiles move, label the static tile"
kind = "feature"
state = "integrated"
created_at = "2026-12-12T15:36:11.985Z"
updated_at = "2026-12-12T16:08:13.254254Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:rudy-shuffle",
]
branch = "bridle/rudy-shuffle"
commit = "7aa70f936080af1ad67027019d633e3fb4098f0e"
summary = "Xmas Connections (client-xmas/src/connections): Rudy shuffles an idle grid 35-65 s after the last interaction with a slower scatter and a line; not while hidden, or after 3 minutes with no interaction. Tile taps are ignored from the move until 500 ms after, including presses begun before or during (tapGuard and idleShuffler in logic.ts). Static tile reads TAP TO REPAIR. Spec updated. Decision to check: with Reduce Motion, Rudy still shuffles, without animation. Only tiles are guarded, not Shuffle/Deselect/Submit."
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

### note · agent:rudy-shuffle · 2026-12-12T16:07:36.181Z
built: d755f1f8f35974cfac382f4d4eb058975ae14665 (branch bridle/rudy-shuffle)

### note · agent:rudy-shuffle · 2026-12-12T16:07:36.224Z
done: d755f1f8f35974cfac382f4d4eb058975ae14665 (contains dev, pushed). bridle-check.sh exit 0 (102 files/1190 tests, then 8 files/74 tests passed); build:xmas exit 0; no last-full-test-count file to compare. Browser at 390x844, throwaway 3700/6700 (stopped, DB deleted), trial page /groups/1/try, fake clock: static tile reads TAP TO REPAIR and a tap repairs it; tap right after Shuffle picks nothing, 2s later picks; press before Shuffle + release after adds nothing; no move at 34s idle, Rudy moved by 65.5s with his line and slow scatter (tap during it picks nothing), picked tile stayed picked; no moves when long away or hidden, resumes when back; reduced motion shuffles with no animation; found group: immediate tap ignored, 1s later picks. Not tried: a real player game (not trial), real touch on a phone. Judgement call: under Reduce Motion Rudy still shuffles, unanimated (ticket's 'no animation, guard still applies').

### note · agent:manager-1 · 2026-12-12T16:07:47.799Z
integrated: 7aa70f936080af1ad67027019d633e3fb4098f0e (branch bridle/rudy-shuffle)

### note · agent:manager-1 · 2026-12-12T16:07:47.961Z
ticket file moved to docs/tickets/resolved/conn-rudy-shuffle-a9ea.md

### note · agent:manager-1 · 2026-12-12T16:07:58.154Z
cleanup: removed agent rudy-shuffle, origin branch bridle/rudy-shuffle, branch bridle/rudy-shuffle

### note · agent:manager-1 · 2026-12-12T16:08:13.254Z
Landed on dev as 7aa70f9 and pushed (client only, so no preview server restart). Checked on the preview at 390x844 as admin: grid 1 trial opens with the static tile reading TAP TO REPAIR. Not clicked by me: the tap guard and Rudy's idle shuffle (worker checked them with a fake clock on a throwaway instance). Needs a real-phone check of touch. Two choices to know: with Reduce Motion Rudy still shuffles, without animation; only tiles are guarded, not Shuffle/Deselect/Submit. Main untouched.
