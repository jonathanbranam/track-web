---
id: tw-cuh9
title: openapi.yaml doesn't parse, so /api/openapi.json is 404 on production
kind: bug
created: 2026-12-12
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-2cb6]
resolved: 2026-12-12T16:23:30Z
---

## The ask

Found by worker try-it while building tw-2cb6; confirmed by the aide, 2026-12-12.

- openapi.yaml:6428 has an unquoted colon followed by a space in its value: `summary: Wrapping papers offered: the canonical list plus ...`. That is invalid YAML.
- GET /api/openapi.json answers 404 on production (xmas.branam.us) and on the preview.

What to do:

- Quote that summary, and fix any other parse error in the file.
- Add a test that openapi.yaml parses, so the next one fails the check instead of silently turning the route off.

Not urgent: agents are pointed at /api/llm-context.md. Build it after tw-a9ea and tw-4ddp.
