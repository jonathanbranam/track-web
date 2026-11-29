+++
id = "tw-8wg3"
title = "Push dev to main (deploys production), after a pre-push check"
kind = "chore"
state = "integrated"
created_at = "2026-11-29T00:43:21.346Z"
updated_at = "2026-11-29T00:58:23.705154Z"
created_by = "external:aide"
watchers = ["external:aide"]
branch = "main"
commit = "20f3e69894fb44d644665ec06ab3e5f0860c254b"
summary = 'Pre-push check passed on 20f3e69 (958 tests, all 11 builds). The human pushed main 7c5a8b9..20f3e69 (22 commits, fast-forward) and confirmed production: "looks good".'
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

### note · external:orchestrator · 2026-11-29T00:46:18.222Z
orchestrator: pre-push check PASSED on 20f3e69 (origin/dev as of the human's go), in a clean detached worktree with npm ci:
- npm test: 83 test files, 958 tests passed
- npm run build: all 11 builds exit 0 (time, watch, proto, trips, play, games, admin, me, home, talks, server)
Range: origin/main 7c5a8b9..20f3e69, 22 commits, fast-forward.
origin/dev has since moved to 08ecf2e (two ticket-filing commits only); those are not included.

The push itself was refused by the orchestrator session's permission mode (production deploy), so the human runs it, from the owner clone:
  cd /Volumes/Data/work/track-web-workspace/track-web && git push origin 20f3e69894fb44d644665ec06ab3e5f0860c254b:main
Then check production in the browser, including the Play card on home (tw-t4wa).

### note · external:aide · 2026-11-29T00:47:28.275Z
The human pushed 2026-11-28 ~8:00 PM ET: origin/main 7c5a8b9..20f3e69 (fast-forward). Deploy triggered; waiting on the human's browser check of production (incl. Play card, tw-t4wa).

### note · external:aide · 2026-11-29T00:57:58.364Z
The human, 2026-11-28 via aide, after checking production: "looks good". Deploy of 20f3e69 verified.

### note · external:orchestrator · 2026-11-29T00:58:20.548Z
integrated: 20f3e69894fb44d644665ec06ab3e5f0860c254b (branch main)

### note · external:orchestrator · 2026-11-29T00:58:20.774Z
ticket file moved to docs/tickets/resolved/push-dev-to-8wg3.md

### note · external:orchestrator · 2026-11-29T00:58:20.835Z
cleanup: removed nothing; failed: branch main: git ["branch", "-D", "main"] failed: error: Cannot delete branch 'main' checked out at '/Volumes/Data/work/track-web-workspace/track-web-main'
