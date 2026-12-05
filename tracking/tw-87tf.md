+++
id = "tw-87tf"
title = "Xmas puzzle 1/3: launch by 12/10 - daily Word Guess, unlocks, tracking, fixes"
kind = "feature"
state = "planned"
created_at = "2026-12-05T14:13:46.681Z"
updated_at = "2026-12-05T15:39:20.620647Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:advisor/gift-puzzle@vesta"]
ticket = "87tf"
+++

docs/tickets/open/xmas-launch-87tf.md

submitted by external:advisor/gift-puzzle@vesta

## Context and order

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

## Game rules that apply to all three (decided by the human)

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

## Ticket 1 scope (needed for the ~2026-12-10 launch)

### Daily Word Guess (Wordle-style; framed as cracking Rudy's password)

- Guess a hidden word in 6 tries. After each guess every letter shows: right
  place, in the word but wrong place, or not in the word.
- Look: the broken-system look, glitchy but readable. Rudy (the rogue AI)
  taunts after a guess.
- Rudy's feedback lies once per game (one letter shows the wrong color), only
  on days the admin turns it on. Light touch: it mustn't make the game unfair.
- Daily puzzle: one word per day from launch (~12/10) to 12/24; a new one at
  midnight US Eastern. Missed days stay playable.
- Admin: enter words and their dates ahead of time; each word may carry an
  unlock (a message, a clue, a code) shown when solved; per-day "Rudy lies"
  toggle.
- Words: 5 letters by default; allow other lengths. Accept any dictionary
  word as a guess, plus an admin-editable list of our own words (AI names
  like GLADOS, family words).
- Players: each plays their own game; the site shows who solved it.
- Phone first: on-screen keyboard showing used letters.

### Unlocks and admin override

- A solve unlocks that word's clue for the solver (per-player).
- Admin override: unlock or share any puzzle or clue, solved or not, with one
  person or the whole family. (The 23rd/24th shared-after-delay rule may
  land in ticket 3 if simpler.)

### "New since your last visit"

- On login, anything new (today's puzzle, a newly unlocked clue) is really
  obvious: a banner.

### Admin tracking (basic)

- Per person: logins, page views (basic counts), and Word Guess attempts,
  guesses and solves per day. Not much detail needed.

### Small fixes

- The admin (user 1) is not offered as a recipient: the family list leaves
  out user 1. Add the admin as a recipient choice.
- Cosmetic: a doubled "Blank tags" heading on the Tags page.
- Cosmetic: the view-as picker crowds the Tags link on a phone.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-05T14:13:46.687Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-05T15:33:30.003Z
readied by external:orchestrator
