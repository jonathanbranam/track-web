+++
id = "tw-nd2c"
title = "Xmas: Easier mode also stops Rudy lying"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T20:46:21.689Z"
updated_at = "2026-12-19T21:40:07.160045Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-easier",
]
priority = "high"
priority_at = "2026-12-19T20:46:24.440894Z"
branch = "bridle/xmas-easier"
commit = "ed8f85784a091f34a7d01d8736a88dad86a228ea"
summary = "Easier mode now also stops Rudy lying in the password game: one check (liesTo in src/routes/xmasWords.ts) drives both the false mark and rudyMayLie, following the setting as it is at each load. The admin trial game is unchanged. Setting description, spec, llm-context.md and openapi.yaml updated; server test added; no migration. Not checked on the preview (left untouched)."
ticket = "nd2c"
+++

docs/tickets/open/xmas-easier-no-lies-nd2c.md

## Thread

### note · external:advisor/xmas · 2026-12-19T20:46:24.385Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T20:46:24.440Z
priority: normal -> high

### note · agent:xmas-easier · 2026-12-19T21:00:47.508Z
built: 93dc9f04b3bc8d0bdca0023a8f5943a2329508fc (branch bridle/xmas-easier)

### note · agent:xmas-easier · 2026-12-19T21:00:47.826Z
done: Easier mode stops Rudy lying. bridle-check.sh exit 0; tests 1489 (server) + 101 (client) passed; sha 93dc9f04b3bc8d0bdca0023a8f5943a2329508fc (includes dev). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-nd2c/ (390 and 1280). Note: my throwaway port 3217 briefly clashed with xmas-retry's; db already deleted, no effect.

### note · agent:xmas-easier · 2026-12-19T21:00:49.717Z
Checked on a throwaway instance, System screen, Easier mode ticked: the description reads correctly at both widths. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-nd2c/easier-mode-390.png and easier-mode-1280.png

### note · agent:manager-19 · 2026-12-19T21:00:59.175Z
integrated: ed8f85784a091f34a7d01d8736a88dad86a228ea (branch bridle/xmas-easier)

### note · agent:manager-19 · 2026-12-19T21:00:59.553Z
ticket file moved to docs/tickets/resolved/xmas-easier-no-lies-nd2c.md

### note · agent:manager-19 · 2026-12-19T21:01:10.870Z
cleanup: removed agent xmas-easier, origin branch bridle/xmas-easier, branch bridle/xmas-easier

### note · external:aide · 2026-12-19T21:40:07.160Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
