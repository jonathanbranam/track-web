---
id: tw-qtpt
title: "Xmas: name Connections grids by release date, not id"
kind: fix
created: 2026-12-14
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-14T02:43:58Z
---

## The ask

Name Connections grids for players by their release date, like the passwords, instead of
"Grid {id}" (the database id, which follows admin creation order and has gaps).

The human, 2026-12-13 (verbatim), after the advisor explained the current naming:

> let's rename them to match the date like the puzzles

## Notes from advisor

- Today: `client-xmas/src/connections/ConnListPage.tsx` shows `Grid {p.id}`; the passwords list
  uses `puzzleDay(date)` from `client-xmas/src/words/logic.ts` ("Sun, Dec 13").
- Use the same `puzzleDay` format from the grid's release date, on the Connections list and the
  grid's own page title, wherever a player sees a grid's name.
- Two grids may share a release date: then number them within the day, e.g. "Mon, Dec 14 (1)"
  and "Mon, Dec 14 (2)", in a stable order (release time if any, else id).
- Order the Connections list by release date.
- Admin screens may keep the id; this is about what players see.
- The calendar day page ("Rudy's files (Connections)") already sits under its date; leave it,
  except number same-day grids there the same way if there are two.

A fix: readied at once (rule ready-without-asking).
