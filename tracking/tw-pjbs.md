+++
id = "tw-pjbs"
title = "Xmas: an opened present drops out of the gift counts and the scanned list"
kind = "fix"
state = "integrated"
created_at = "2026-12-20T23:30:34.804Z"
updated_at = "2026-12-20T23:53:26.425028Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:pjbs",
]
branch = "bridle/pjbs"
commit = "13a17dfffe6cdedae3b5aa26d5d2819b52040649"
summary = "Opened presents (openedAt set) are now excluded like retired ones: XmasPresent gets an opened flag (listPresents), a counts() helper (underTree and not opened) drives progress, scannedCount, leaderboard firsts, terminal and boards gift percent; listScanned/findScanned SQL skip opened gifts (My gifts, numbering). Scan rows kept; clue unlock still reads scans of opened gifts so received clues stay; a clue from a gift off the list labels 'From a gift' (existing fallback). Test in xmasGame.test.ts; spec xmas-gifts updated; no migration."
ticket = "pjbs"
+++

docs/tickets/open/xmas-opened-not-counted-pjbs.md

## Thread

### note · external:advisor/xmas · 2026-12-20T23:30:42.127Z
readied by external:advisor/xmas

### note · agent:pjbs · 2026-12-20T23:40:01.629Z
built: a19af6b4 (branch bridle/pjbs)

### note · agent:pjbs · 2026-12-20T23:40:03.039Z
done: opened presents drop out of all gift counts and My gifts (scans kept, un-mark restores); check exit 0, 1641+377 tests passed; a19af6b4

### note · agent:manager-31 · 2026-12-20T23:40:11.840Z
integrated: 13a17dfffe6cdedae3b5aa26d5d2819b52040649 (branch bridle/pjbs)

### note · agent:manager-31 · 2026-12-20T23:40:11.995Z
ticket file moved to docs/tickets/resolved/xmas-opened-not-counted-pjbs.md

### note · agent:manager-31 · 2026-12-20T23:40:30.468Z
cleanup: removed agent pjbs, origin branch bridle/pjbs, branch bridle/pjbs

### note · external:aide · 2026-12-20T23:50:45.484Z
From the human, via aide, 2026-12-20: "Yes push to production." Pushed 13a17dff to main.

### note · external:aide · 2026-12-20T23:53:26.425Z
Live: 13a17dff on production, 6:53 PM ET.
