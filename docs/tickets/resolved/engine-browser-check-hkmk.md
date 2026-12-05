---
id: tw-hkmk
title: Browser-check the xmas game engine's unchecked paths and fix what is found
kind: fix
created: 2026-12-05
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3g92]
resolved: 2026-12-05T16:50:32Z
---

## The ask

tw-3g92 (xmas game engine) landed 74a0b06 on dev without a browser check by its worker (rule verify-ui-in-a-browser). manager-1 checked only the typed-step path and progress/leaderboard on the preview after landing. The client code has no tests.

Click through at 390x844 (playwright-cli, screenshots in /tmp/track-verify/) on a throwaway instance (own ports and database, docs/dev-second-instance.md; never the preview on 3100/6160; stop what you start by pid), using the click-through lines on tw-3g92's thread:
- the admin clue form on /clues (creating each clue type through the form, not the API)
- present clues, place tags, timed unlocks, the box-ID failsafe, the may-open-box notice
- the sharing delay (and password clues)
- view-as
- the known wording bug: the home banner says "something was unlocked in the hunt" when a step has only appeared and is not solved yet. Fix the wording to match the state.

Fix what you find, with a test where one fits. Report one line per item (what you clicked and saw), and the checks green.

Out of scope: the Connections game (tw-hkws), real-iPhone testing, scripts/seed-xmas.ts.

Model: Sonnet. Touches client-xmas/src/game and admin/CluesPage.tsx, which tw-hkws may also touch: the manager decides whether to run them together or one after the other.

## Approval

A follow-up fix to tw-3g92, approved by the human 2026-12-05 via aide (track-web, m-1063). The kind is fix, so readied by the orchestrator (rule ready-without-asking).
