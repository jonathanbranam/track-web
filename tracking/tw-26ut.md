+++
id = "tw-26ut"
title = "Xmas: a tag puzzle can wait until the player has solved another puzzle"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T22:54:30.605Z"
updated_at = "2026-12-18T23:18:26.749712Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:tag-gate",
]
priority = "urgent"
priority_at = "2026-12-18T22:54:31.145834Z"
ticket = "26ut"
+++

docs/tickets/open/xmas-tag-gate-26ut.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:54:31.088Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:54:31.145Z
priority: normal -> urgent

### note · external:advisor/xmas · 2026-12-18T22:54:31.531Z
Readied: the human asked for it on 2026-12-18 ("can we build something to gate this").

### note · external:orchestrator · 2026-12-18T22:55:00.641Z
From orchestrator, 2026-12-18 5:56 PM ET: release plan. Start right after tw-95wa's release commit exists. The worker branches from that release commit, not from dev, and squashes to one further release commit on top of it, on its own branch, with nothing from the finale. So tonight can ship either tw-95wa alone or both. Then the same work goes to dev in the usual way. Its migration, if any, is the next free number after tw-95wa's and must not depend on 0070 or 0071. Cut-off: checked by 8:30 PM ET to go out tonight, otherwise tomorrow. Check in the diff: while closed, right and wrong tags and a puzzle waiting for its launch time all give the same answer from the server; no player response names the requirement. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-26ut/ .
