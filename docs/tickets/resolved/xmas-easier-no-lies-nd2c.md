---
id: tw-nd2c
title: "Xmas: Easier mode also stops Rudy lying"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-pd77]
resolved: 2026-12-19T21:00:59Z
---

## The ask

For a player in Easier mode, Rudy never lies in the password game. Filed by advisor xmas for the human, 2026-12-19.

Timing: on the preview, the 2026-12-20 and 2026-12-22 passwords have Rudy's lie on. 12-20 opens at 6 AM ET tomorrow, so this is wanted on the preview today, in time for a release tonight.

### The human's words, 2026-12-19 (verbatim)

> the "easy for esther" should also disable rudy lying

"Easy for esther" is the Easier mode setting on the admin's System screen.

### Today

Easier mode only stops Rudy's own shuffles (Connections, Snowflake). The password game ignores it: `src/routes/xmasWords.ts` uses `word.rudyLies` alone, in `rows` (the false mark) and in `puzzle` (`rudyMayLie`, the warning).

### What to build

- For a player with `xmasRepo.isEasier(userId)`, every mark is true, no tile is pointed out as lied about, and `rudyMayLie` is false, so no warning shows. One check used by both places, so they can't disagree.
- Other players on the same day still get the lie and the warning. The admin's "Try it" game is unchanged.
- It follows the setting as it is now: ticking a player in the middle of a game corrects the marks at the next load.
- The setting's description (`client-xmas/src/admin/EasierMode.tsx`) says both: Rudy never shuffles the board on his own and never lies about a letter.
- Update the spec (`openspec/specs/xmas-gifts/spec.md`: "Rudy lies" and the easier-mode requirement). No migration.

### Done when

- A server test: on a day Rudy lies, the ticked player gets true marks and no warning, during and after the game, and another player still gets both.
- On dev and the preview, data kept. To production on the human's go.
