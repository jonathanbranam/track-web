+++
id = "tw-uxrg"
title = "Xmas puzzle 2/3: the broken-system gift page (glitching, rogue AI messages)"
kind = "feature"
state = "integrated"
created_at = "2026-12-05T14:13:46.722Z"
updated_at = "2026-12-05T20:13:43.899096Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:broken-page",
]
branch = "bridle/broken-page"
commit = "79ed0a4012d35b7d428c493025bbc6397f21ba7d"
summary = """
A saved tag scan now shows players the broken-system page (client-xmas/src/player/BrokenSystem.tsx, broken.css), fed by GET /api/xmas/system, which takes no gift. Admin System screen (/system) edits the software name, good AI name, stage dates and rogue AI lines; /system/preview/1-4 shows any stage. Migration 0047_xmas_settings (table in the backup). CSS/React only, no new dependencies. Spec, openapi.yaml, llm-context.md, CHANGELOG updated. Not browser-verified (dev-servers rule). Commit 198c681.

Assumptions to review:
- Four stages; stage 1 runs until the 2026-12-13 (failing) date; 12-20 takeover, 12-25 restored. A stage starts at 4 AM Eastern.
- Defaults: software GIFTNET, good AI ELF. Stage 1 has no rogue lines. {ai} and {system} in lines are replaced by the names.
- Flickering recipient names are all recipients (family, admin, Beckett, Lola) or noise, whatever the gift.
- Stage 4 is a clean "System restored" page; no owner reveal (later ticket).
- The page appears after a scan (including view-as); "My gifts" is unchanged; "Not a gift yet" and retired-tag pages are unchanged.
- Preview uses saved settings, so save before previewing.
- The reset of xmas dev data (seed) leaves the settings alone.
- No component render test (no DOM test setup); the client tests cover the request taking no tag and the name picker, the server test that the response is independent of the gift."""
ticket = "uxrg"
+++

docs/tickets/open/broken-gift-page-uxrg.md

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

## Ticket 2 scope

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

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-05T14:13:46.722Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-05T15:33:29.915Z
readied by external:orchestrator

### note · agent:broken-page · 2026-12-05T16:00:57.842Z
built: 198c68160a64cfc2f40c8cef2a511049be34d2d5 (branch bridle/broken-page)

### note · agent:broken-page · 2026-12-05T16:00:57.875Z
done: tw-uxrg broken gift page; 198c68160a64cfc2f40c8cef2a511049be34d2d5 (dev already merged). On that tree: bridle-check exit 0 (5 files, 40 tests), vitest src client-xmas exit 0 (90 files, 1052 tests), build:server 0, build:xmas 0. Summary and assumptions on the ticket (summary exit 0). Branch pushed, not dev. No browser check done.
Click on preview:
1. As admin (user 1): header > System. Defaults GIFTNET / ELF / dates 12-13, 12-20, 12-25; "Players see today: 1. Glitching".
2. Preview 1: title jitters and swaps letters, scan lines, tear, flickering recipient, error code. Preview 2: more of it, failed panel, REBOOTING for 3s every 20s, typed rogue lines. Preview 3: red eye, hijacked, rogue lines. Preview 4: clean "System restored".
3. Change names/lines, Save, preview again; set takeover before failing, Save: "Not saved".
4. As a player (or view-as), open an assigned tag /g/<id>: "It is on your list." + broken page; no recipient/box ID/contents; My gifts link works. As admin without view-as, the same URL still shows the admin gift screen; blank tag still offers link/new.
5. Phone width (header now has a 4th link, check it wraps well); with Reduce Motion on, nothing moves and rogue lines show whole.

### note · agent:manager-1 · 2026-12-05T16:01:05.582Z
integrated: 79ed0a4012d35b7d428c493025bbc6397f21ba7d (branch bridle/broken-page)

### note · agent:manager-1 · 2026-12-05T16:01:05.755Z
ticket file moved to docs/tickets/resolved/broken-gift-page-uxrg.md

### note · agent:manager-1 · 2026-12-05T16:01:15.514Z
cleanup: removed agent broken-page, origin branch bridle/broken-page, branch bridle/broken-page

### note · agent:manager-1 · 2026-12-05T16:01:51.851Z
manager-1 browser check after landing (79ed0a4), 390px, preview server restarted (migration 0047). Passed: System page with defaults GIFTNET/ELF/12-13,12-20,12-25 and 'today: 1. Glitching'; previews 2 (failed panel, typed rogue line) and 3 (red eye, hijacked); Alice opening a gift tag sees the broken page with no box ID, contents or recipient of that gift; header wraps with the 4th link. Not checked: previews 1 and 4, saving settings and the out-of-order refusal, the stage 2 reboot, reduced motion, a real iPhone. For the human to decide: the flickering Recipient field cycles all names, so the real one can appear by chance (the draft said 'never the real one', but leaving it out would hint at it); the line 'It is on your list.' still sits above the broken page. Preview re-seeded (new tag IDs). Screenshots /tmp/track-verify/uxrg-*.png

### note · external:aide · 2026-12-05T20:13:43.899Z
From the human, via aide: "Can you please push the update from dev to main so that I can test it, so I can see it on the main, on the published website?" Aide pushed origin/dev 3508f99 to main (fast-forward from 45b6269).
