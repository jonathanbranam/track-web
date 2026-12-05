---
id: tw-8xbz
title: Let workers verify UI in a browser on their own throwaway instance
kind: chore
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T20:23:01Z
---

## The ask

The human, 2026-12-05 via aide: "Yes, workers should be able to use the browser to verify their work. Absolutely, definitely."

Change the project rule `.bridle/rules/dev-servers.md` (workers never run a dev server or browser) so it no longer conflicts with base rule `verify-ui-in-a-browser`. Workers MAY run a throwaway instance on their own ports and their own SQLite file, with their own user (`docs/dev-second-instance.md`), drive it with a browser, and must stop it by pid and delete its database when done. The human's preview (ports 3100/6160) and the developer's dev server and dev database stay off limits; never kill or restart them, never create users in them.

Precedent: tw-87tf's worker did exactly this and caught the Word Guess keyboard running off a short iPhone screen before landing.
