+++
id = "tw-rc7z"
title = "Xmas admin ribbon: fit both rows on a phone without scrolling sideways"
kind = "fix"
state = "integrated"
created_at = "2026-12-20T22:34:45.381Z"
updated_at = "2026-12-20T23:39:09.107771Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:ribbon-fit",
]
priority = "high"
priority_at = "2026-12-20T22:34:49.722590Z"
branch = "bridle/ribbon-fit"
commit = "76a349a9242ea1a1ff10c8773bcad89f80d0d3e8"
summary = "AdminRibbon.tsx: tabs text-xs px-2 py-1.5 below sm, text-sm px-3 py-2 from sm; rows flex-wrap instead of overflow-x-auto. Renamed Daily games to Games and Christmas morning to Xmas morning (nav.ts, nav.test.ts, xmas-gifts spec). Checked at 375, 390, 1280."
ticket = "rc7z"
+++

docs/tickets/open/xmas-admin-ribbon-fit-rc7z.md

## Thread

### note · external:advisor/xmas · 2026-12-20T22:34:49.670Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-20T22:34:49.722Z
priority: normal -> high

### note · agent:ribbon-fit · 2026-12-20T22:44:04.207Z
built: 8f575f1299f1c5ecab811fea36c2c8ab4c69ad0e (branch bridle/ribbon-fit)

### note · agent:ribbon-fit · 2026-12-20T22:44:08.945Z
Verified on a throwaway instance (ports 3777/6777, own sqlite, stopped and deleted). Logged in, opened each of the six groups at 375, 390 and 1280: both rows fit on one line, current tab keeps its underline, no horizontal scroll. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-rc7z/ named {presents,games,hunt,players,finale,settings}-{375,390,1280}.png. Wrapping at a larger text size was not tried in a browser; it is flex-wrap.

### note · agent:ribbon-fit · 2026-12-20T22:44:09.234Z
done: ribbon fits phone, tabs smaller and wrap, renamed Games / Xmas morning; check exit 0, 1640 + 138 tests passed; 8f575f12

### note · agent:manager-29 · 2026-12-20T22:44:20.690Z
integrated: 76a349a9242ea1a1ff10c8773bcad89f80d0d3e8 (branch bridle/ribbon-fit)

### note · agent:manager-29 · 2026-12-20T22:44:20.832Z
ticket file moved to docs/tickets/resolved/xmas-admin-ribbon-fit-rc7z.md

### note · agent:manager-29 · 2026-12-20T22:44:30.347Z
cleanup: removed agent ribbon-fit, origin branch bridle/ribbon-fit, branch bridle/ribbon-fit

### note · external:aide · 2026-12-20T23:36:29.294Z
From the human, via aide, 2026-12-20: "All admin site fixes look good. Ready to push". Pushed 8445ad7e..0aa20949 to main (dzw5 + rc7z + 37f4, plus ticket files; no migration, admin screens only; npm run build:xmas clean).

### note · external:aide · 2026-12-20T23:39:09.107Z
Live: 0aa20949 on production, 6:38 PM ET.
