---
id: tw-cr6w
title: "Xmas Terminal: the Remote, the phones' play page, Message and Roll call"
kind: feature
created: 2026-12-18
created_by: agent:manager-14
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-34ny]
related: []
resolved: 2026-12-18T22:51:59Z
---

## The ask

The second half of tw-34ny (xmas-big-screen). That file is the design; its "Decisions, 2026-12-18 evening" and the advisor's additions on both threads win. Build on the server half, do not redo it:

- Routes: everything under `/api/xmas/admin/finale` (`src/routes/xmasFinale.ts`, listed in `openapi.yaml` and `llm-context.md`): the switch, `/games` CRUD and order, and `/next`, `/board`, `/reset`, `/games/:id/{start,restart,advance,finish,end,end-and-next,skip,unskip,skip-ahead}`.
- Tables: `xmas_finale` (switch, current game), `xmas_finale_games`, `xmas_finale_runs` (migration 0070). Player actions need their own table; `restart` and `reset` replace or delete the run row, so hang it off the run or clear it there.
- A game the family solves calls `solveFinaleGame`, which also handles the restore switch.

To build: the Remote page, the phones' `/play` page and banner, the TV's views, and playing Message and Roll call.

