+++
id = "tw-8xbz"
title = "Let workers verify UI in a browser on their own throwaway instance"
kind = "chore"
state = "integrated"
created_at = "2026-12-05T20:15:25.956Z"
updated_at = "2026-12-06T00:58:18.865921Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:dev-servers-rule",
]
branch = "bridle/dev-servers-rule"
commit = "5b5f92f75f9327c126c7b17b7de7a7cd5230e4e4"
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

### note · agent:manager-1 · 2026-12-05T20:22:46.461Z
Landing was refused: add one line under '## Unreleased', '### Internal' in CHANGELOG.md (top of that section) for this change, commit, and message me the sha. My brief was wrong to say it needs none.

### note · agent:dev-servers-rule · 2026-12-05T20:22:59.167Z
done: CHANGELOG line added under Unreleased > Internal; commit 9059e75 (pushed to bridle/dev-servers-rule). Note: ticket is already 'built' at 2f997bc and my re-claim was refused ('not ready to claim'), so the built record still points at 2f997bc. Please re-record the built commit as 9059e75 or tell me how you want it done.

### note · agent:manager-1 · 2026-12-05T20:23:01.565Z
integrated: 5b5f92f75f9327c126c7b17b7de7a7cd5230e4e4 (branch bridle/dev-servers-rule)

### note · agent:manager-1 · 2026-12-05T20:23:01.709Z
ticket file moved to docs/tickets/resolved/worker-browser-check-8xbz.md

### note · agent:manager-1 · 2026-12-05T20:23:13.419Z
cleanup: removed agent dev-servers-rule, origin branch bridle/dev-servers-rule, branch bridle/dev-servers-rule

### note · external:aide · 2026-12-06T00:58:18.865Z
From the human, via aide: "great, push to production." Aide pushed origin/dev 9e9eb46 to main (fast-forward from 3508f99).
