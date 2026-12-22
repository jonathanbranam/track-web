---
id: tw-577d
title: "Finale TV: even layout for the system boxes and the message signature"
kind: fix
created: 2026-12-22
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-22m3, tw-bmeg]
resolved: 2026-12-22T22:24:09Z
---

## The ask

Three changes from the human's play-through of the finale on the preview, 12/22. All three must be in the finale's production release. Due Wed 12/23 noon.

## 1. Even layout for the system boxes and the signature

The human, via advisor finale (12/22, 4:25 PM ET), on the first message, with screenshots of /terminal at three browser window sizes: "Layout on rudy takes the screen. ... The wrapping and layout of the boxes isn't ideal."

Seen in the screenshots:

- The eight system boxes wrap unevenly: 5 + 3 in two windows (the last three wider than the first five), 6 + 2 centered in the widest one.
- In two of the three, SELF-TEST is too narrow for "NOT OPEN": the state drops to a second line and that box is twice as tall as its neighbours.
- In the narrowest window the signature "-RUDY" breaks after the dash: the "-" ends one line and "RUDY" is alone on the next.

Wanted:

- Always 4 + 4: two rows of four boxes, all the same width and height, at any window size a TV or laptop would use. Same on every finale screen that shows the boxes.
- Name and state always on one line in each box, with the longest pairs (SELF-TEST and MECHANICAL with NOT OPEN; also the passing "REPAIRING..." state).
- A signature at the end of a message (-RUDY, -ELF) never breaks after its dash. Best: on its own line under the message.
- Where a screen shows what a system gave (the ending), that text may still make a row taller; nothing may be cut off.

## 2. MEMORY is NOT OPEN until its game is played

The human, via advisor finale (12/22, 4:31 PM ET): "I don't know why memory shows fault unless that is part of the sequence. it feels confusing"

MEMORY shows FAULT from the first message on, because it is in its own game and waits on no other puzzle. Wanted: NOT OPEN, dashed like the others, until the memory game is the one being played (getting ready counts as played); then FAULT, and OK when it is repaired. POWER, the first step, keeps FAULT from the start. The same on the phones. The restore % does not change. Likely place: `finaleSystems` in `src/utils/xmasSystems.ts` (the branch for games that are not puzzle steps; `locked` is there already for puzzles).

## 3. Two titles change

The human said yes (12/22, 4:31 PM ET) to advisor finale's proposal. The message texts stay the same.

- "Rudy takes the screen" becomes "Rudy is in charge now"
- "ELF breaks in" becomes "Message from ELF"

Change them in `scripts/xmas-finale/draft.json`, the Undo list in `docs/xmas/finale-placeholder.md`, and any test that uses them. No alias or rename code in the load script: production has none of these games yet. On the preview the two existing games are renamed once through the admin API, by id, before the script is run again, so that there are no old copies and the order stays. That happens only after the orchestrator says the preview is clear.

## How to verify

- Server tests for MEMORY: NOT OPEN before its game, FAULT while getting ready and playing, OK when solved, and the restore % unchanged throughout.
- In a browser on a throwaway instance loaded with the script: 1920x1080, 1280x720, 960x540 and about 900x610, on the message, puzzle, story, memory and ending screens. Always 4 + 4, nothing cut off. Screenshots.
- Both tsc runs (root, and -p client-xmas/tsconfig.app.json) and bridle-check clean. No migration.
- Do not land on dev and do not restart or load the preview without the orchestrator's word: the human is playing there, and the preview serves client files live.
