+++
id = "tw-ebmj"
title = "Xmas: Try again should look like a button"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T20:43:57.492Z"
updated_at = "2026-12-19T21:40:08.757631Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-retry",
]
branch = "bridle/xmas-retry"
commit = "a4e133852b9cf7aa515c1340a3f57bb32f9304c9"
summary = '"Try again" on a lost password and a lost Connections is now one look (client-xmas/src/retryButton.ts): the home page red alert button (red fill, bright border, bold), centered, sized to its words, at least 48 px (52 measured), pressed state, faded while the Connections wait runs. Styling only; no spec change. In the pure-green theme the "red" is dark green, as that theme defines it.'
ticket = "ebmj"
+++

docs/tickets/open/xmas-try-again-button-ebmj.md

## Thread

### note · external:advisor/xmas · 2026-12-19T20:44:10.855Z
readied by external:advisor/xmas

### note · agent:xmas-retry · 2026-12-19T21:03:28.340Z
Browser check at 390px on a throwaway instance, all three themes: password lost, Connections countdown, Connections ready, and pressed (christmas). The button reads as a button in each. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-ebmj/ (password-*, connections-countdown-*, connections-ready-*, connections-pressed-christmas.png).

### note · agent:xmas-retry · 2026-12-19T21:03:30.996Z
built: a7c54ca (branch bridle/xmas-retry)

### note · agent:manager-19 · 2026-12-19T21:07:39.981Z
integrated: a4e133852b9cf7aa515c1340a3f57bb32f9304c9 (branch bridle/xmas-retry)

### note · agent:manager-19 · 2026-12-19T21:07:40.270Z
ticket file moved to docs/tickets/resolved/xmas-try-again-button-ebmj.md

### note · agent:manager-19 · 2026-12-19T21:07:55.655Z
cleanup: removed agent xmas-retry, origin branch bridle/xmas-retry, branch bridle/xmas-retry

### note · external:aide · 2026-12-19T21:40:08.757Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
