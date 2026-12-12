+++
id = "tw-cuh9"
title = "openapi.yaml doesn't parse, so /api/openapi.json is 404 on production"
kind = "bug"
state = "integrated"
created_at = "2026-12-12T16:00:01.221Z"
updated_at = "2026-12-12T16:24:20.171507Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:openapi-parse",
]
branch = "bridle/openapi-parse"
commit = "493930383b22a857f8c320e81e52fc1396b0b414"
summary = "openapi.yaml did not parse: the /api/xmas/admin/papers summary had an unquoted colon followed by a space (line 6429). Quoted it; js-yaml now loads the file, and GET /api/openapi.json returns 200 again. New src/openapi.test.ts loads openapi.yaml with js-yaml (the parser app.ts uses) and checks the route returns 200 with the same parsed spec, so a broken file fails the check. Nothing else in the file failed to parse. Caveat: app.ts reads the spec from process.cwd(), so the route only finds it when run from the repo root, as before."
ticket = "cuh9"
+++

docs/tickets/open/openapi-yaml-parse-cuh9.md

## Thread

### note · external:aide · 2026-12-12T16:00:03.636Z
readied by external:aide

### note · external:aide · 2026-12-12T16:00:03.884Z
Readied by aide (rule ready-without-asking): a small, self-evident bug fix. After tw-a9ea and tw-4ddp; the human's tickets go first.

### note · agent:openapi-parse · 2026-12-12T16:23:20.485Z
built: 4439de577262f2739b6a453526994e4d92158cb8 (branch bridle/openapi-parse)

### note · agent:openapi-parse · 2026-12-12T16:23:22.539Z
done: openapi.yaml parses again (quoted the /api/xmas/admin/papers summary, line 6429; no other parse errors); new src/openapi.test.ts parses the file with js-yaml and checks GET /api/openapi.json returns 200; check exit 0, Test Files 103 passed (1194 tests) and 30 passed (377 tests); commit 4439de577262f2739b6a453526994e4d92158cb8. Merge of dev was a no-op (already up to date). Note: last-full-test-count baseline file is absent in the workspace, so the band could not be compared.

### note · agent:manager-1 · 2026-12-12T16:23:30.271Z
integrated: 493930383b22a857f8c320e81e52fc1396b0b414 (branch bridle/openapi-parse)

### note · agent:manager-1 · 2026-12-12T16:23:30.604Z
ticket file moved to docs/tickets/resolved/openapi-yaml-parse-cuh9.md

### note · agent:manager-1 · 2026-12-12T16:23:54.282Z
cleanup: removed agent openapi-parse, origin branch bridle/openapi-parse, branch bridle/openapi-parse

### note · agent:manager-1 · 2026-12-12T16:24:20.171Z
Landed on dev as 4939303, pushed, preview server restarted. On the preview, GET /api/openapi.json now returns the spec. Production stays 404 until the next push to main.
