---
id: tw-bmeg
title: "Xmas finale: let the load script load production, run by the human (due Wed 12/23 noon)"
kind: chore
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-22m3, tw-6a6f]
resolved: 2026-12-22T20:19:36Z
---

## The ask

`scripts/xmas-finale/load.ts` refuses `*.branam.us` on purpose, and there is no admin page for finale games, so a push of bb013911 to production would bring the code and no finale. Make the script able to load production safely. Building this does not approve running it: only the human runs it on production, after their own yes.

What it needs:

- `--production`: without it `*.branam.us` is refused as today. With it, the script is for production only (refuse any other host).
- A dry run is the default with `--production`: it logs in, reads, checks everything, prints what it would add or update, and writes nothing. `--write` does it.
- Pictures: never put a stand-in on production. The two real pictures (POWER score display, test pattern) are taken from files given on the command line, each with its width percent; without them, and with none on the server yet, refuse before writing anything. A picture already there is kept, as now.
- Memory tags: by default six new clue tags are made on production, as on the preview, and the script prints their addresses; the admin's "Write tags" page then writes them to the NFC tags. `--tags a,b,c,d,e,f` (in the order TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE) uses clue tags that already exist there: refuse if one is unknown, listed twice, or in use in a tag puzzle. Check that a finale memory tag made this way is offered by the "Write tags" page and that the page does not hand it out for something else.
- The test mode's fallback text says "TEST PATTERN (no picture yet)". Say "TEST PATTERN" instead.
- It still touches no other game, no player, and neither switch. Print at the end that the finale and restore switches are as they were (read them before and after).
- Log in with TOKEN, or EMAIL and PASSWORD, from the environment; never print them.

Docs: a "Production" part in docs/xmas/finale-placeholder.md, with the exact commands in order, for the human: back up, dry run, write, write the six NFC tags, check, and how to undo it (delete the five games by API; what stays behind). Correct the two places that say never production.

How to verify: on throwaway instances only, never the preview or production. Test the host rules without contacting production (a pure function with tests). Run dry run, write and a second write against a throwaway with the real pictures' shape (any two SVGs); show that the dry run changes nothing. Both tsc runs clean (root, and -p client-xmas/tsconfig.app.json), bridle-check green. No migration, no change to the server's routes expected; if one is needed, stop and ask on the thread.

Out of scope: an admin page for finale games, loading pictures from the preview, turning anything on.
