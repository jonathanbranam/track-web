+++
id = "tw-dzw5"
title = "Xmas admin: group the 14 header tabs and rename the pages"
kind = "feature"
state = "claimed"
created_at = "2026-12-20T21:54:17.754Z"
updated_at = "2026-12-20T22:15:11.073144Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:admin-ribbon",
]
summary = "Admin ribbon in client-xmas only: nav.ts + AdminRibbon.tsx (six group tabs, page row, sideways scroll, View As stays right); renames per table; System split into /system (Game), /system/look, /system/story via a section prop on SystemPage; Easier mode and Typing codes at /players/easier and /players/typing; TV screens at /finale/tv (TerminalSetting, includes TV preview link); FormToggle.tsx makes add/edit forms start collapsed and close after save (Passwords, Connections, Snowflake, Clues + hunt settings, Gift tags generate, Advent start, Story edit; Puzzles and Clue tags already open from a button and now return to the list after save). Old addresses unchanged. Spec: new 'Admin ribbon' requirement in xmas-gifts plus address fixes. Not collapsed on purpose: Remote's live controls and the Clues failsafe box. Check ran 138 xmas tests; no last-full-test-count file existed."
ticket = "dzw5"
+++

docs/tickets/open/xmas-admin-nav-dzw5.md

## Thread

### note · external:advisor/xmas · 2026-12-20T22:01:32.170Z
readied by external:advisor/xmas
