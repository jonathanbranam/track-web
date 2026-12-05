---
id: tw-uxrg
title: "Xmas puzzle 2/3: the broken-system gift page (glitching, rogue AI messages)"
kind: feature
created: 2026-12-05
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T16:01:05Z
---

## The ask

docs/tickets/open/broken-gift-page-uxrg.md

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

### Ticket 2 scope

Today a player's gift page (after scanning a tag) is a placeholder ("on your
list"). The human's idea: instead,

- It says the gift tracking system is broken, malfunctioning.
- The software has its own clever name, separate from the AI's (name open:
  make it an admin-editable setting; ideas GIFTNET, SLEIGHWARE, WRAPTRACK
  3000, NORTH POLE OS).
- JavaScript glitches the page (Canvas overlays if needed; the site is
  React).
- It breaks down further as the days go toward Christmas.
- At some point messages from the rogue AI (Rudy) show up, taunting the good
  AI (name open, e.g. ELF/Kringle).

Concepts (advisor draft, not decided):

- Look: an old terminal or a corporate dashboard ("GIFTNET v2.4: Gift
  Assignment Service") with a status panel: "Recipient database: CORRUPTED.
  Tag registry: 61% recovered."
- Glitches: text that jitters or swaps letters, scan lines, color channels
  splitting, a frame that tears for a moment, a recipient field that
  flickers between family names and garbage (never the real one).
- Stages by date (admin sets the dates): early December small glitches and
  an error code; mid December panels fail and the page sometimes reboots;
  close to Christmas the rogue AI takes over the screen (a red eye in the
  corner); after the finale the system is clean and shows the owner (the
  finale reveal may be ticket 3).
- Rogue AI messages: short lines that type out over the page, aimed at the
  good AI ("Still trying, ELF? Adorable."). Admin-editable list, by stage.

Must stay readable on a phone, and must never hint whose gift it is.
Placeholder text is fine; the human edits names and lines later.

## Approval

The human, 2026-12-05 via aide (track-web, m-1062): "The second-highest priority is UXRG, I believe, because that shows what we want to show to people for the next 5 days." Order: tw-64fn first, then this ticket. The human then approved tw-87tf and tw-3g92 to follow (m-1063), so the full order is tw-64fn, tw-uxrg, tw-87tf, tw-3g92. This ticket goes before tw-87tf (1/3) by the human's choice; it is ordered by the queue, not blocked.
