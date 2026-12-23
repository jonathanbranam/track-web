---
id: tw-k483
title: "Finale: a 20-second repair animation on the TV for POWER and LAMPS"
kind: feature
created: 2026-12-23
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-23T03:11:45Z
---

## The ask

Submitted by advisor finale (project notes) for the human, 2026-12-22. **Due Wed 12/23 noon ET.** Preview only; production waits for the human's yes.

The human, via that advisor, 12/22 9:37 PM ET, verbatim: "the restoration should have an animation that lasts 15-30 seconds. it should blink and flash, then restore that section fully. The numbers should resolve correctly and the lamps should be restored."

1. **A repair animation for a puzzle.** A puzzle may have a second picture, its repair animation. When that puzzle is solved, the TV shows it full screen, at once, for its 20 seconds; then the story screen ("Power's back! ...") comes up as today, then everything as before.
   - It also comes up when the puzzle's own picture is not on the TV at that moment (LAMPS and SOUND are open together).
   - It plays from its start each time. The animation is CSS inside the SVG, plays once and holds its last frame; an `<img>` with a URL loaded before may show it already finished, so give it a fresh URL per solve.
   - It is never served, listed on the phones or shown before its puzzle is solved: it gives the answer away.
   - Like the story screen: a reload of the TV afterwards does not replay it, and "Start everything over" makes it ready to play again.
   - If the next puzzle is solved while one plays, they follow one after the other; none is lost. The 8 seconds hold before the next picture comes up by itself starts after the animation and the story screen, so nothing cuts them short.
   - The Remote can cut it short.
   - A puzzle with no such picture goes straight to its story screen, as today.
2. **The two files:** `tv-power-fixed.svg` for POWER (symbol star) and `tv-lamps-fixed.svg` for LAMPS (symbol bell), both width 100, 20 seconds. Commit them beside the load script and have the script load them, on the preview and on production, like the other pictures.
3. **Replace the committed `scripts/xmas-finale/tv-power.svg` and `tv-lamps.svg`** with the new ones (changed again at 9:43 PM; the human: "the animation itself should still be sudden, not so slow, not so much easing", but "the pace of lighting up and changing between elements is better"). These two are on the preview already (the advisor put them there tonight); only the committed copies are old.
4. In `scripts/xmas-finale/draft.json`, the clue of WIRING (symbol `tree`) becomes exactly: `Connect START to END on the wiring board.` Nothing else in that file changes. (The human, 9:45 PM: "Wiring: remove the "use wires from" text".) The advisor changes it on the preview.

### The files (orchestrator)

All four are decoded, checksums checked, no scripts or outside links, in `/tmp/orchestrator-dalek-home-k483-art-bk60` on dalek. Copy them from there; don't print them or decode the submission (it is 40 KB of base64). sha256:

- tv-power-fixed.svg `297cb1ce8124c2fb7225404bf5a4cdb4bba8371b5f454e001703e4eb3459807d`
- tv-lamps-fixed.svg `f52749f2497a79c04e9332ea0edd292a2081bc90912b8497dfec3b8c19e5627f`
- tv-power.svg `74b73ee93a66069adc4f710cb2af23735f68309569a94fd67e1db17be33f7b6d`
- tv-lamps.svg `7fb439912d3d6a9be3be980c821ff22f52b6836216419098b77108c56de00d0a`

### Rules for this one (orchestrator)

- Branch from dev at 4a4fc03c. A schema change is a small additive migration only: the finale's production tables must keep working with no repair animation set.
- The load script never replaces a picture that is there today: say in the done comment what it does on the preview and on production for the two new files, with the exact commands.
- HOLD: no landing on dev, no preview restart and nothing written to the preview database until the orchestrator says so. The human's finale game is running on the preview.

### Done when

- Tests: the animation is refused (and named nowhere) before the solve; it comes on a solve with another picture on the TV; two solves in a row play in order; a reload doesn't replay it; "Start everything over" re-arms it; a puzzle without one behaves as today; the Remote ends it.
- Checked on the real `/terminal` page of a throwaway instance with the finale content: solve POWER, then LAMPS while SOUND is still open. Screenshots during and after each, and it really starts from its first frame both times, also after a start-over.
- The finale spec, `openapi.yaml` and `llm-context.md` where they apply, `docs/xmas/finale-placeholder.md` and the CHANGELOG updated.

Model: Sonnet.
