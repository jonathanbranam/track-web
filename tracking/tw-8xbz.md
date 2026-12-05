+++
id = "tw-8xbz"
title = "Let workers verify UI in a browser on their own throwaway instance"
kind = "chore"
state = "built"
created_at = "2026-12-05T20:15:25.956Z"
updated_at = "2026-12-05T20:22:39.946746Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:dev-servers-rule",
]
branch = "bridle/dev-servers-rule"
commit = "2f997bc"
summary = "Rewrote .bridle/rules/dev-servers.md (the only file changed; docs-only, no CHANGELOG line). Workers may now run a throwaway instance on their own ports with their own SQLite file and user, drive it with playwright-cli (screenshots to /tmp/track-verify/), and stop it by pid and delete its database. The preview (3100, 6110-6160), dev servers (3000, 6010-6060), harness (4100-4300, 5175-5177) and data.db stay off limits. Caveat: docs/dev-second-instance.md's recipe uses 3100 and 6135 for the throwaway instance, and 3100 is the preview server's port. The rule tells workers to pick other ports; the doc needs the same fix in a follow-up."
ticket = "8xbz"
+++

docs/tickets/open/worker-browser-check-8xbz.md

## Thread

### note · external:aide · 2026-12-05T20:15:32.700Z
Readied by aide: chore with the human's explicit approval (quoted in The ask).

### note · external:aide · 2026-12-05T20:15:36.279Z
readied by external:aide

### note · agent:dev-servers-rule · 2026-12-05T20:22:38.026Z
built: 2f997bc (branch bridle/dev-servers-rule)

### note · agent:dev-servers-rule · 2026-12-05T20:22:39.946Z
done: dev-servers rule rewritten for throwaway browser instances; 2f997bc
