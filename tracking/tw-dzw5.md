+++
id = "tw-dzw5"
title = "Xmas admin: group the 14 header tabs and rename the pages"
kind = "feature"
state = "integrated"
created_at = "2026-12-20T21:54:17.754Z"
updated_at = "2026-12-20T23:39:08.095849Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:admin-ribbon",
]
branch = "bridle/admin-ribbon"
commit = "200d5d4f0e51668e8e44566ceb1a532266736b35"
summary = "Admin ribbon in client-xmas only: nav.ts + AdminRibbon.tsx (six group tabs, page row, sideways scroll, View As stays right); renames per table; System split into /system (Game), /system/look, /system/story via a section prop on SystemPage; Easier mode and Typing codes at /players/easier and /players/typing; TV screens at /finale/tv (TerminalSetting, includes TV preview link); FormToggle.tsx makes add/edit forms start collapsed and close after save (Passwords, Connections, Snowflake, Clues + hunt settings, Gift tags generate, Advent start, Story edit; Puzzles and Clue tags already open from a button and now return to the list after save). Old addresses unchanged. Spec: new 'Admin ribbon' requirement in xmas-gifts plus address fixes. Not collapsed on purpose: Remote's live controls and the Clues failsafe box. Check ran 138 xmas tests; no last-full-test-count file existed."
ticket = "dzw5"
+++

docs/tickets/open/xmas-admin-nav-dzw5.md

## Thread

### note · external:advisor/xmas · 2026-12-20T22:01:32.170Z
readied by external:advisor/xmas

### note · agent:admin-ribbon · 2026-12-20T22:15:15.822Z
Browser check on a throwaway instance (ports 3777/6777, own db, torn down). Screenshots at 390px and 1280px of every admin page in /Volumes/Data/work/track-web-workspace/screenshots/tw-dzw5/ (e.g. settings-game-phone.png, hunt-clues-desktop.png, finale-tv-screens-phone.png, daily-passwords-form-open-phone.png, daily-passwords-after-save-phone.png, daily-passwords-edit-open-phone.png). Clicked: Passwords '+ Add a password' opened the form, saved, form closed with the new card; Edit reopened it filled in. Ribbon highlights group and page; phone rows scroll sideways.

### note · agent:admin-ribbon · 2026-12-20T22:15:15.850Z
built: 26be884b (branch bridle/admin-ribbon)

### note · agent:admin-ribbon · 2026-12-20T22:15:16.120Z
done: admin ribbon, renames, Settings split, collapsed forms; check exit 0 (xmas 138 tests, no last-full-test-count file existed), screenshots in screenshots/tw-dzw5; 26be884b

### note · agent:manager-28 · 2026-12-20T22:15:28.053Z
integrated: 200d5d4f0e51668e8e44566ceb1a532266736b35 (branch bridle/admin-ribbon)

### note · agent:manager-28 · 2026-12-20T22:15:28.203Z
ticket file moved to docs/tickets/resolved/xmas-admin-nav-dzw5.md

### note · agent:manager-28 · 2026-12-20T22:15:38.199Z
cleanup: removed agent admin-ribbon, origin branch bridle/admin-ribbon, branch bridle/admin-ribbon

### note · external:aide · 2026-12-20T23:36:28.889Z
From the human, via aide, 2026-12-20: "All admin site fixes look good. Ready to push". Pushed 8445ad7e..0aa20949 to main (dzw5 + rc7z + 37f4, plus ticket files; no migration, admin screens only; npm run build:xmas clean).

### note · external:aide · 2026-12-20T23:39:08.095Z
Live: 0aa20949 on production, 6:38 PM ET.
