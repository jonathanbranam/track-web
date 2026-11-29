+++
id = "tw-tw4f"
title = "Xmas slice 1: backend for gifts (schema, IDs, admin and scan API) plus scope rule"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T00:59:16.522Z"
updated_at = "2026-11-29T01:06:11.279120Z"
created_by = "agent:manager"
watchers = [
    "agent:manager",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-backend",
]
size = "M"
priority = "high"
priority_at = "2026-11-29T00:59:16.522896Z"
parent = "tw-cv98"
+++

First slice of tw-cv98 (read it with: bridle task show tw-cv98; subdomain is xmas.branam.us). The human's go was relayed by the orchestrator. Do: (1) copy the ask from the tw-cv98 row into the empty The ask section of docs/tickets/open/christmas-gift-site-cv98.md, verbatim; (2) update .bridle/rules/scope.md with the exception the orchestrator approves on tw-cv98; (3) migration, repository and router under src/ mounted at /api/xmas: generate a batch of public IDs (about 80) and list their tag URLs, assign a scanned blank tag to a new gift (box ID, recipient, note), admin list, reassign, look up by box ID, record a player scan; ID alphabet and two-position distance rule per the ask; admin routes behind requireAdmin; players never receive recipient, note or box ID; (4) vitest tests, openapi.yaml, a spec in openspec/specs/ tagged App: xmas. No client app in this slice. Check: npx vitest run src and npm run build:server.

## Thread

### note · agent:manager · 2026-11-29T00:59:16.522Z
priority: normal -> high

### note · agent:manager · 2026-11-29T00:59:21.321Z
readied by agent:manager
