---
id: tw-3g92
title: "Xmas puzzle 3/3: game engine - shared progress, clue gifts, place tags, time locks, leaderboard, Connections"
kind: feature
created: 2026-12-05
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T16:25:47Z
---

## The ask

docs/tickets/open/xmas-game-engine-3g92.md

submitted by external:advisor/gift-puzzle@vesta

### Context and order

From advisor (gift-puzzle), for the human's Christmas 2026 gift puzzle on
xmas.branam.us (app client-xmas, API /api/xmas/*, spec
openspec/specs/xmas-gifts/spec.md). Three tickets, build in this order:
1. Launch: daily Word Guess, clue unlocks + admin override, "new since last
   visit", admin tracking, small fixes (needed for the ~2026-12-10 launch)
2. The broken-system gift page
3. The game engine (shared progress, clue gifts, place tags, time locks,
   leaderboard, Connections)

The human's words, 2026-12-05: "I think all those need to be built, but I
think we can build them all pretty quickly. I think we could submit them and
give an ordering. We can go ahead and build a first version of each of those
tickets. They'll all get built within a few hours, so the most of the concern
on timing is me having time to review them and make sure that they do what I
need."

So: build a first version of each, in order; the human reviews each version
before it is considered done. Content (words, puzzles, story text) is entered
later by the human through admin screens; ship with placeholders.

### Game rules that apply to all three (decided by the human)

- Players: the family, every member of the "Branams" group except the admin
  (user 1). The family works together. Josiah is home 2026-12-16, Judah
  2026-12-19; the game must never stall waiting for someone.
- Nothing ever shows whose gift it is until the finale. Players never see a
  gift's IDs, contents, paper or recipient.
- Phone first (iPhone Safari).
- Clue sharing: early and mid game, each player unlocks their own clue by
  solving it themselves ("It would be disappointing if Josiah solved a new
  one in 5 minutes and nobody else got to enjoy it or had a reason to
  play."). Down to the wire (the 24th, maybe the 23rd; configurable), a solve
  is shared with the whole family after a short delay (5-10 minutes;
  configurable). Admin override, always: unlock or share any puzzle or clue,
  solved or not, with one person or the whole family.

### Ticket 3 scope

### Scanning and progress

- Shared family progress (a progress bar), not each person's. Each scan
  fills it. Once most presents (not all) are scanned, the puzzle starts.
- Same gift, different clue per player: each player sees their own piece, so
  everyone wants to scan every gift. (Idea: found pieces go into one shared
  family vault.)
- Ordinary gifts: every gift gets a tag and box ID and isn't tied to the
  game. Clue gifts (clues or puzzle pieces inside) are the only scans that
  matter, and are date gated as well as scan gated: admin marks a gift as a
  clue gift and sets its per-player clues and release date.
- Whether a scan unlocks anything has nothing to do with whose gift it is:
  opaque to everybody.
- Failsafe: if a tag fails, the admin enters the gift's box ID on the site
  and unlocks that present's clue for everybody.
- Puzzle boxes: the app says when a box may be opened, naming it by its
  wrapping paper ("the box in the gold star paper"), which the site already
  records; no ID is ever shown.

### Place tags

- A second kind of tag, not on a gift: hidden around the house, in
  stockings, or foil-wrapped inside a box (scannable only once opened). On
  the site it's a clue tag, not a gift; scanning it shows its clue/unlock.

### Time locks and puzzle-step unlocks

- Some things unlock only after a date or hour.
- Unlocks after puzzle steps: typed answers (e.g. a word that opens the next
  step); the piano step (someone plays the opening of "Still Alive"; v1 can
  be typing the note letters A-G; pitch detection via the mic over https is
  a later idea).
- The 23rd/24th rule: solves shared with the whole family after a
  configurable delay (if not done in ticket 1).
- Time unlocks must be obvious on the next login (ticket 1's banner).
  Notifications by email or text: maybe, later.

### Leaderboard and tracking

- Scans per person and added up for the family.
- Fun leaderboard: who scanned each gift first, who has scanned the most.
- Admin: puzzle attempts per person.

### Connections mini game (Connections-style)

- 16 words in a 4x4 grid. Pick 4 that share a connection and submit. A right
  group locks in as a colored row with its name; a wrong guess costs one of
  4 mistakes; "one away" when 3 of 4 are right. Shuffle and deselect
  buttons. Groups get harder from the first color to the last.
- Glitches on theme, small effect on play: tiles flicker now and then
  (briefly garbled or another word, then back); a wrong guess makes the grid
  shudder and Rudy comments; shuffle sometimes scatters and slides back;
  maybe one corrupted tile shows static until tapped. Never a glitch that
  hides a word for long or changes the answer.
- Puzzles: several, released on dates or unlocked by progress.
- Admin: enter each puzzle (4 groups, each a name and 4 words), an unlock
  shown when solved (message, clue, code), and a release date.
- Players: each plays their own game; the site shows who solved it. After 4
  mistakes, try again (maybe after a wait).
- Clue sharing per the common rules above. Newly released puzzle is obvious.
- Admin tracking: attempts, mistakes and solves per person.
- Phone first: the grid fits a phone; long words shrink.

### Maybe

- A page for visitors who aren't logged in.

## Approval

The human, 2026-12-05 via aide (track-web, m-1063): "Now build the other two tickets after this. Just put them in sequence order, though." Full order: tw-64fn, tw-uxrg, tw-87tf, tw-3g92. This is fourth.
