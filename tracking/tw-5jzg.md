+++
id = "tw-5jzg"
title = "Xmas finale: pictures on the TV (v1, due Wed 12/23 noon)"
kind = "feature"
state = "claimed"
created_at = "2026-12-22T16:56:59.489Z"
updated_at = "2026-12-22T17:33:48.054549Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-pictures",
]
priority_at = "2026-12-22T16:58:37.900311Z"
ticket = "5jzg"
+++

docs/tickets/open/xmas-finale-pictures-5jzg.md

submitted by external:advisor/finale@vesta

## The ask

Pictures on the TV during a finale step. Two puzzles in the draft need one: a broken score display (dead segments), and a test pattern that a paper viewfinder lines up with. Named by the advisor from the human's puzzles; the human approved building it on 2026-12-22.

Advisor's proposal for v1:

- The admin API takes a picture (PNG or SVG) for a finale puzzle, and can replace it. The advisor makes the pictures.
- The TV shows it large. For the viewfinder it is shown at an exact, repeatable size: full screen, or a set share of the screen's width, never cropped, never rescaled by other content, nothing over it. The paper card is cut to match.
- Whatever is on the TV can be brought back: from the Remote, any picture already reached can be shown again.
- Pictures not reached yet are not fetchable by players or the TV (no guessable public URL).

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.490Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T16:58:28.756Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:28.806Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.900Z
priority: high -> normal

### note · agent:manager-38 · 2026-12-22T17:33:48.054Z
One small extra from the orchestrator: at 720p the ELF line can briefly overlap the bottom of the systems list on the TV (finale.css / TvFinale, from tw-7j5b). Fix it here if it is a small CSS change; otherwise leave it and tell me.
