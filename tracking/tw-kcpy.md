+++
id = "tw-kcpy"
title = "Xmas: a wait after wrong answers to a puzzle's question"
kind = "fix"
state = "built"
created_at = "2026-12-19T20:53:06.053Z"
updated_at = "2026-12-19T21:43:46.904338Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-wrong-wait",
]
branch = "bridle/xmas-wrong-wait"
commit = "2d9bb9e"
summary = "A wait after wrong answers to a typed question: 15s, 30s, 30s, then 1 min from the 3rd wrong one, count starts over 5 min after the last stored answer, none in Easier mode. Worked out from xmas_clue_attempts (answerWaitEnds in src/utils/xmasGame.ts, constants there); no migration. During a wait the answer route is 429 {error, retryAt, game}; open steps carry retryAt and retryIn (seconds left, so phone clocks don't matter). Attempts stamped after the site's clock (a dev fake time set back) are ignored."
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

### note · agent:xmas-wrong-wait · 2026-12-19T21:43:46.535Z
built: 2d9bb9e (branch bridle/xmas-wrong-wait)

### note · agent:xmas-wrong-wait · 2026-12-19T21:43:46.904Z
done: wait after wrong answers built; check exit 0, 1502 + 101 tests passed, sha 2d9bb9e (includes dev). Screenshots named on the thread.
