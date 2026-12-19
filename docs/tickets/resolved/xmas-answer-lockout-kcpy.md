---
id: tw-kcpy
title: "Xmas: a wait after wrong answers to a puzzle's question"
kind: fix
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-19T21:43:56Z
---

## The ask

Slow down guessing at a puzzle's typed question: after a few wrong answers, the player must wait. Filed by advisor xmas for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> We should add a lock-out time for the word entry; similar to password lock out to keep someone from trying a bunch of answers too quickly.

Asked whether that is the typed answers to a puzzle's question (like "the matrix"), they said: "yes that's what I mean". On the first numbers (up to 5 minutes) they said: "i definitely don't want to make someone wait 5 minutes". Then: "30second is a little too long. Let's do like 15s, 30s, 30s, 1min". Those are the numbers below; keep them easy to change (constants in one place).

This is the question box on a typed step, not the daily password game (Word Guess), whose tries are already limited.

### Today

`POST /api/xmas/game/clues/:id/answer` (`src/routes/xmasGame.ts`) takes any number of answers at any speed. Every attempt is stored with its player and time in `xmas_clue_attempts`.

### What to build

- The first 3 wrong answers by a player on a question: no wait after the first two. After the 3rd, 15 seconds; after the 4th, 30 seconds; after the 5th, 30 seconds; after the 6th and each later one, 1 minute. Never longer than 1 minute.
- The count resets completely 5 minutes after that player's last guess on that question (the last one taken, a repeat included; not from the end of the wait, and a guess refused during a wait doesn't move it): they get the 3 free tries again (the human: "after 5 min wait, it resets completely", "that should be 5min after their last guess").
- Per player and per question: nobody else waits, and the player's other questions stay open.
- The server enforces it, worked out from the stored attempts and the site's clock (`xmasNow`, as the Connections retry wait does), so a reload or another device doesn't get around it. An answer sent during a wait is refused with the time the wait ends, is not stored, is not checked (not even if right), and does not lengthen the wait.
- The same wrong answer sent again, compared as answers are (ignoring case, spaces and punctuation), does not count as another wrong one. An empty answer never counts.
- A player in Easier mode (`xmasRepo.isEasier`) never waits.
- On the page: during a wait the box and its button are disabled, with a short line from Rudy and a countdown as on a lost Connections; it opens by itself at zero. What was typed stays.
- The admin marking the question solved works during a wait. The play-history reset clears the wait, since it clears the attempts.
- No migration should be needed. Update `openapi.yaml` and the spec (`openspec/specs/xmas-gifts/spec.md`, the typed-step requirement).

### Done when

- Server tests: the wait after the 3rd to 7th wrong answers (15 s, 30 s, 30 s, 1 min, 1 min); refusal during it, even of the right answer; accepted after it; another player and another question unaffected; a repeated wrong answer not counted; a full reset after 5 quiet minutes; Easier mode never waits.
- Screenshots at phone width of the wait and of the box open again.
- On dev and the preview, data kept. To production on the human's go.
