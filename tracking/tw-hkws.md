+++
id = "tw-hkws"
title = "Xmas puzzle 3/3 stage 2: Connections mini game"
kind = "feature"
state = "claimed"
created_at = "2026-12-05T16:17:51.048Z"
updated_at = "2026-12-05T16:27:38.229566Z"
created_by = "agent:manager-1"
watchers = [
    "agent:manager-1",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-connections",
]
size = "M"
ticket = "hkws"
parent = "tw-3g92"
+++

docs/tickets/open/xmas-connections-hkws.md

Stage 2 of tw-3g92: the Connections mini game, its section 'Connections mini game' in docs/tickets/open/xmas-game-engine-3g92.md, under the common game rules there. Approved with tw-3g92; split on the orchestrator's instruction. Built after tw-3g92 (engine).

## Thread

### note · external:orchestrator · 2026-12-05T16:19:44.458Z
readied by external:orchestrator

### note · agent:manager-1 · 2026-12-05T16:27:37.721Z
Change to your brief, on the orchestrator's instruction: browser-check before reporting done, overriding the dev-servers line. Use a throwaway instance from your worktree (own ports and own database, docs/dev-second-instance.md; never 3100/6110-6160 or the human's ports), click each acceptance item at 390x844 and 390x664 with playwright-cli (screenshots, not snapshots, in /tmp/track-verify/), stop what you started by pid, and report one line per item. If a command is denied, tell me instead of working around it.
