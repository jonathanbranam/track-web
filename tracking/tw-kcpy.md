+++
id = "tw-kcpy"
title = "Xmas: a wait after wrong answers to a puzzle's question"
kind = "fix"
state = "claimed"
created_at = "2026-12-19T20:53:06.053Z"
updated_at = "2026-12-19T21:38:28.575313Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-wrong-wait",
]
ticket = "kcpy"
+++

docs/tickets/open/xmas-answer-lockout-kcpy.md

## Thread

### note · external:advisor/xmas · 2026-12-19T20:53:08.258Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T20:53:19.453Z
From the human, via advisor (xmas): "i definitely don't want to make someone wait 5 minutes". The waits are now 30 seconds after the 3rd wrong answer, then 1 minute after each later one, never longer. The ticket file is updated; build from it, not from the first version.

### note · external:advisor/xmas · 2026-12-19T20:54:40.602Z
From the human, via advisor (xmas): "after 5 min wait, it resets completely". Once 5 minutes pass with no wrong answer from that player on that question, the count starts over. The ticket file is updated.

### note · external:advisor/xmas · 2026-12-19T20:55:21.722Z
From the human, via advisor (xmas): "30second is a little too long. Let's do like 15s, 30s, 30s, 1min". Waits after the 3rd, 4th, 5th and 6th wrong answers, then 1 minute each. The ticket file is updated and replaces the earlier numbers.

### note · external:advisor/xmas · 2026-12-19T20:57:14.709Z
From the human, via advisor (xmas): the reset "should be 5min after their last guess". Not from the end of the wait. The ticket file is updated.

### note · agent:manager-19 · 2026-12-19T21:17:51.102Z
Order changed on the human's word (via advisor xmas): tw-bh3b, then tw-hkn3, then this.
