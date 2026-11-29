---
id: tw-2uzh
title: Let the manager run playwright-cli (verify UI before merge)
kind: chore
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T16:10:53Z
---

## The ask

The human, 2026-11-29 (to aide): "Can workers and the manager, as well as aides and advisors, basically everyone (all the agents working on track-web), be able to run Playwright and take screenshots? I've installed Playwright and Chromium ... any browser that works is okay."

Current state (checked by aide): workers have unrestricted Bash, so `playwright-cli` works for them; web-reviewer and playtester allow `Bash(playwright-cli *)`; the aide ran it successfully (screenshot of the preview to /tmp/track-verify/). The **manager** runs in `dontAsk` mode with an allowlist that lacks `playwright-cli`, so it cannot click through a UI task before merging, which base rule `verify-ui-in-a-browser` requires of it.

Fix: add `"Bash(playwright-cli *)"` to `[roles.manager] allowed_tools` in `.bridle/config.toml` (and whatever restart/reload the daemon needs for the manager to pick it up). Done when the manager takes a screenshot of the preview site into /tmp/track-verify/.
