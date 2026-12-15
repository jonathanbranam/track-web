---
id: tw-zfza
title: "Xmas: player reports clues not moving to the clues and leaderboards section (investigate only)"
kind: bug
created: 2026-12-14
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-15T21:52:32Z
---

## The ask

A player report, relayed by the human 2026-12-14 ~6:40 AM ET in the aide session. The human (verbatim):

> Player report; I'm not sure if this is an actual issue or a misunderstanding. In either case we should investigate. Don't fix or change anything w/o checking with me:

The player's words (verbatim, as relayed):

> Clues don't seem to be moving to clues and leaderboards section- I got my screen shots though

Ask: INVESTIGATE ONLY. Find out what the player most likely did and saw, and whether it is a bug or a misunderstanding:

- What "the clues and leaderboards section" is on the player site (production b71c66b), and what is supposed to make a clue appear there (e.g. a solved puzzle or Connections grid, a registered gift, a time unlock).
- Whether recent changes could cause clues not to appear: tw-zy3s (counts only gifts under the tree, live 10:42 PM 12-13), tw-bb6h wording (live 9:59 PM), tw-er4b advent calendar, tw-pa74, tw-qtpt.
- Reproduce on a throwaway instance if useful (rule dev-servers). Do NOT touch production data, the preview's data, or data.db.

Report findings on this thread: bug or misunderstanding, the cause, and the proposed fix or wording change. Do not change code, data or content until the human approves (the human's words above). The human may be able to share the player's screenshots.
