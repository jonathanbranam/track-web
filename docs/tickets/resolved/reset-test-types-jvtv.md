---
id: tw-jvtv
title: Fix server type check in xmasReset.test.ts
kind: fix
created: 2026-12-21
created_by: agent:manager-32
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3e4p]
resolved: 2026-12-21T13:17:47Z
---

## The ask

Follow-up to tw-3e4p (e3c0aa6e): npx tsc --noEmit -p . is red, TS7024 at src/routes/xmasReset.test.ts lines 210 and 212 (item arrow functions implicitly return any). Annotate their return types. Test file only, plus a CHANGELOG line under Internal.
