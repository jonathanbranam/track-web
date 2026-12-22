---
id: tw-4uua
title: "Xmas: every wrong answer starts a wait, 15 s then 30 s"
kind: fix
created: 2026-12-22
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-kcpy, tw-cz39]
resolved: 2026-12-22T14:33:06Z
---

## The ask

Every wrong answer must start a wait, so players can't spam the send button. Filed by advisor xmas for the human, 2026-12-22. Wanted on production this morning: Tuesday's puzzle (five pictures to put in order) is being played today.

### The human's words, 2026-12-22 about 8:15 AM ET (verbatim), after trying the order screen

> One problem though we need a cooldown to stop players spamming the submit button. We always need this. It can be shorter than previous though. All the cooldowns should be first 15s then 30s then reset to zero after two minutes idle.

And, a few minutes later:

> One solution shared would be best

### Today

`answerWaitEnds` in `src/utils/xmasGame.ts` serves both typed steps and the order screen (`src/routes/xmasTagOrder.ts`). The first two wrong answers are free, then the waits are 15, 30, 30 and 60 seconds, starting over 5 minutes after the last answer. A repeated wrong answer doesn't count, so the same wrong order can be sent forever with no wait. The finale puzzle step has its own flat 5 seconds (`WRONG_WAIT_MS` in `src/utils/xmasPuzzleStep.ts`). The countdown and its line are written separately on the order page, the game page and the finale's `PuzzleStep.tsx`.

### What to build

- After the 1st wrong answer: 15 seconds. After the 2nd and each later one: 30 seconds, never longer.
- The count starts over 2 minutes after that player's last answer taken on that puzzle (from the answer, not from the end of the wait; a refused one doesn't move it). The next wrong answer is then 15 seconds again.
- A repeated wrong answer or order now counts like any other and starts a wait. An answer with nothing to compare still doesn't count.
- One shared solution: typed steps, the order screen and the finale puzzle step all use the same server function and the same constants, and the pages share one countdown and wait line. `WRONG_WAIT_MS` goes. In the finale the count is per player across the whole puzzle step, as its wait is now.
- The wait line on the page says "Too many wrong answers", which is untrue after one. Wording, on the pages that show it:

| Now | New |
| --- | --- |
| RUDY: Too many wrong answers. Cool your circuits. Try again in 0:15 | RUDY: Cool your circuits. Try again in 0:15 |

- Everything else stays: per player and per puzzle (the finale as above), enforced by the server from the stored attempts and the site's clock; an answer sent during a wait is refused, not judged or stored; what was typed or arranged stays on the screen; the button opens by itself at zero; Easier mode never waits.
- Easier mode never waits in the finale either, so there is one rule.
- Not in this ticket: the Connections retry time after a lost grid (set per grid by the admin). It is a penalty for losing, not a wait on a send button.
- No migration. Update `openapi.yaml`, `llm-context.md` and `openspec/specs/xmas-gifts/spec.md` (typed steps, tag puzzles to put in order, the finale puzzle step, and their scenarios).

### Done when

- Server tests, for a typed step, an order and the finale puzzle step: 15 s after the 1st wrong, 30 s after the 2nd, 3rd and 4th; the same wrong answer sent again also waits; refused during the wait, even the right answer; taken after it; back to 15 s after 2 idle minutes; another player and another puzzle unaffected; Easier mode never waits.
- Phone-width screenshots of the order screen: the wait after one wrong order, and open again after it; and of the wait on a typed step and the finale puzzle step.
- On dev and the preview, data kept. To production on the human's go.
