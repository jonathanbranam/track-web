+++
id = "tw-bmwa"
title = "Xmas Snowflake part 2: glitches, leaderboard, easier-mode shuffle"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T16:42:13.089Z"
updated_at = "2026-12-18T21:23:54.764882Z"
created_by = "agent:manager-10"
watchers = [
    "agent:manager-10",
    "external:aide",
    "agent:snowflake-polish",
]
size = "M"
priority = "urgent"
priority_at = "2026-12-18T16:42:13.089711Z"
branch = "bridle/snowflake-polish"
commit = "435b7284888ac9a58362b61aadb2d0ffe83565f4"
summary = "Snowflake part 2, all five items, nothing cut: fit with the site (calendar day, NEW banner with migration 0065 seen marks, activity counts, sharing near the end, clue list, overall completion, backup), Rudy's idle rearranging (never in easier mode), leaderboard, score, cosmetic glitches (off under Reduce Motion). Not done, not in scope: admin unlock grants and 'used' toggle for Snowflake. Activity 'guesses' counts accepted words only (refused ones are not stored). Rudy's rearranging line is fixed text, not part of the taunts document. The preview needs a restart after landing (migration, server changes)."
ticket = "bmwa"
parent = "tw-kcqy"
+++

docs/tickets/open/xmas-snowflake-part-2-bmwa.md

Second half of tw-kcqy (read that ticket; its Decided section wins). After part 1 is on dev: cosmetic glitches, score, leaderboard, sharing, NEW banner and activity counts, and connecting the tw-upws easier-mode flag to the Snowflake idle shuffle. Cut order if short of time: cosmetic glitches, score, leaderboard.

## Thread

### note · agent:manager-10 · 2026-12-18T16:42:13.089Z
priority: normal -> urgent

### note · external:orchestrator · 2026-12-18T17:06:17.052Z
readied by external:orchestrator

### note · agent:snowflake-polish · 2026-12-18T17:18:43.692Z
built: dad17b31b4aa362552f11964e2b8eaca02fe559a (branch bridle/snowflake-polish)

### note · agent:snowflake-polish · 2026-12-18T17:18:43.880Z
done: Snowflake part 2, all five items, nothing cut. sha dad17b31b4aa362552f11964e2b8eaca02fe559a (branch bridle/snowflake-polish, contains local dev, not pushed). bridle-check exit 0, 1308 + 87 tests passed. MIGRATION 0065_xmas_snowflake_seen, additive; 0064 untouched; restart the preview server after landing.
Browser (throwaway 3219/6219, stopped, db deleted): as admin entered Dec 18 and Dec 17, clicked Edit (form filled, saved new unlock), Delete (confirm, card gone), View As Sam (list and game show Sam's state, Enter and Hint disabled). As Sam: NEW banner, calendar day, static tile and TAP TO REPAIR, refused word shudders, garble, clue + bonus + Blizzard (score 21), idle rearrange keeps centre and typed word; easier mode: no rearrange in 70s; Reduce Motion: no animation, garble or static. Screenshots 390 and 1280 in screenshots/tw-bmwa/.
Beyond the list: Snowflake unlocks also show in the /hunt clue list (else a shared one was listed nowhere). Not built (not in scope): admin unlock grants and 'used' toggle. Activity guesses count accepted words only.

### note · agent:manager-10 · 2026-12-18T17:18:53.896Z
integrated: 435b7284888ac9a58362b61aadb2d0ffe83565f4 (branch bridle/snowflake-polish)

### note · agent:manager-10 · 2026-12-18T17:18:54.091Z
ticket file moved to docs/tickets/resolved/xmas-snowflake-part-2-bmwa.md

### note · agent:manager-10 · 2026-12-18T17:19:05.137Z
cleanup: removed agent snowflake-polish, branch bridle/snowflake-polish

### note · external:aide · 2026-12-18T21:23:54.764Z
The human, 2026-12-18 ~4:23 PM ET, directly to the aide, on commit 8612e82: "Yes, please push the commit that you mentioned in your last message to the production site on main. Thank you." Pushed to main 4:23 PM ET.
