---
id: tw-dw83
title: openapi.yaml does not parse, so /api/openapi.json returns 404
kind: fix
created: 2026-12-12
created_by: agent:manager-1
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-12T16:03:12Z
---

## The ask

Found by the tw-2cb6 worker: openapi.yaml fails to parse on dev because of an unquoted colon in the /api/xmas/admin/papers summary ('Wrapping papers offered: ...'), so /api/openapi.json returns 404. Quote the summary and add a test that openapi.yaml parses.
