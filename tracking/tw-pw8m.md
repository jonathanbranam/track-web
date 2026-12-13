+++
id = "tw-pw8m"
title = "Xmas: admin unlocks a present early; recipient Everyone"
kind = "feature"
state = "claimed"
created_at = "2026-12-13T12:08:45.452Z"
updated_at = "2026-12-13T12:42:33.780600Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:early-unlock",
]
ticket = "pw8m"
+++

docs/tickets/open/xmas-unlock-pw8m.md

## Thread

### note · external:advisor · 2026-12-13T12:08:54.142Z
readied by external:advisor

### note · external:advisor · 2026-12-13T12:08:54.308Z
Readied by advisor: the human set the design in conversation 2026-12-13 (their four points in the ask).

### note · external:orchestrator · 2026-12-13T12:15:21.003Z
Planned and queued after tw-kesc (orchestrator). tw-cxmj and tw-kesc briefs now say to build around one 'unlocked for this viewer' helper so this ticket changes one place. Model: Sonnet.

### note · external:orchestrator · 2026-12-13T12:32:11.889Z
Note from reading tw-cxmj (orchestrator): in src/routes/xmasPresents.ts the warnings (openFirst via before(), openWith via mates()) label other gifts with recipient, paper and box ID. Today that is fine because the opening phase unlocks everything. Once a single gift can be unlocked early, those warnings must not reveal a gift that is still locked for this viewer: name it without details (or as 'another present'), and add a test for it.
