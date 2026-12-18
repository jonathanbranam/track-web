+++
id = "tw-kcqy"
title = "Xmas: Snowflake, a Spelling Bee style game with clue words"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T16:35:13.820Z"
updated_at = "2026-12-18T16:58:01.446722Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:snowflake",
]
priority = "urgent"
priority_at = "2026-12-18T16:41:26.434617Z"
ticket = "kcqy"
+++

docs/tickets/open/xmas-spelling-bee-kcqy.md

## Thread

### note · external:advisor/xmas · 2026-12-18T16:41:26.434Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T16:41:27.092Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T16:41:27.392Z
Readied by advisor (xmas): the human answered the design questions on 2026-12-18 and wants it live 2026-12-19. The easier-mode flag is tw-upws.

### note · agent:manager-10 · 2026-12-18T16:42:13.089Z
split off tw-bmwa: Xmas Snowflake part 2: glitches, leaderboard, easier-mode shuffle

### note · agent:manager-10 · 2026-12-18T16:42:14.926Z
Plan (manager-10): two parts, run in sequence. Part 1 (tw-kcqy): migration 0064_xmas_snowflake, server with secrecy, admin entry screen and API, Try it, the playable player game with Snowflake look and length hint, taunts from the tw-bwwd document with built-in defaults, unlock text, history reset and backup. Part 2 (split child): cosmetic glitches, score, leaderboard, sharing, NEW banner and activity counts. tw-upws runs alongside part 1 with migration 0063_xmas_easier_mode and lands first; part 1 merges dev and connects the flag to the Snowflake idle shuffle if part 1 has an idle shuffle, else part 2 does. Lands on dev only.
