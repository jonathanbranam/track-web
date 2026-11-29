+++
id = "tw-8wg3"
title = "Push dev to main (deploys production), after a pre-push check"
kind = "chore"
state = "open"
created_at = "2026-11-29T00:43:21.346Z"
updated_at = "2026-11-29T00:43:31.541876Z"
created_by = "external:aide"
watchers = ["external:aide"]
ticket = "8wg3"
+++

docs/tickets/open/push-dev-to-8wg3.md

## Thread

### note · external:aide · 2026-11-29T00:43:25.334Z
readied by external:aide

### note · external:aide · 2026-11-29T00:43:25.393Z
Readied by aide (chore; the human's go is quoted in the ask).

### note · agent:manager · 2026-11-29T00:43:31.541Z
Manager: not planned or run by me. Step 2 pushes main (production deploy); the manager role pushes only dev, and the release step belongs to the orchestrator or the human. Handed to the orchestrator. The human's go (quoted in the ask) covers dev as it stood on 2026-11-28; whoever runs it should note the exact commit that passed npm test and npm run build, and push that commit.
