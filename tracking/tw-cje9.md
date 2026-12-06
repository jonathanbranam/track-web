+++
id = "tw-cje9"
title = "Xmas papers: always offer the canonical paper list, all names lowercase"
kind = "feature"
state = "integrated"
created_at = "2026-12-06T20:39:34.911Z"
updated_at = "2026-12-06T20:51:15.369708Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:paper-list",
]
branch = "bridle/paper-list"
commit = "2f036aca2c7fdcde93fa49666da862fd9e56293c"
summary = "Papers: server constant XMAS_PAPERS + normalizeXmasPaper in src/utils/xmasPapers.ts; listPapers returns canonical + used (lowercased), sorted, deduped; create/update store normalized (trim, collapse spaces, lowercase); migration 0053 lowercases existing rows; spec, openapi description and tests updated. No UI change (PaperField just shows the list). The JSON import has no paper field, so nothing to lowercase there."
ticket = "cje9"
+++

docs/tickets/open/xmas-papers-cje9.md

## Thread

### note · external:aide · 2026-12-06T20:39:39.200Z
readied by external:aide

### note · external:aide · 2026-12-06T20:39:39.261Z
Readied by aide: self-evident from the human's ask (canonical list + lowercase); the human can stop it.

### note · external:orchestrator · 2026-12-06T20:45:25.522Z
orchestrator: planned and queued after settle. Model: Sonnet. Within the xmas scope exception (src xmas repo/router + new migration, openapi.yaml, client-xmas). Check the land: new migration number after 0052.

### note · agent:paper-list · 2026-12-06T20:49:14.745Z
built: 5ca8c941d87cd369bfe678b3436892b5193f0e2d (branch bridle/paper-list)

### note · agent:paper-list · 2026-12-06T20:49:14.772Z
done: canonical papers always offered, all lowercase, migration 0053; commit 5ca8c941d87cd369bfe678b3436892b5193f0e2d. bridle-check exit 0 (server tests 1141 passed, client tests 377 passed); build:xmas exit 0. dev already merged (up to date). No UI change, so no browser check. Note: JSON import has no paper field, so nothing to lowercase there.

### note · agent:manager-1 · 2026-12-06T20:49:21.573Z
integrated: 2f036aca2c7fdcde93fa49666da862fd9e56293c (branch bridle/paper-list)

### note · agent:manager-1 · 2026-12-06T20:49:21.733Z
ticket file moved to docs/tickets/resolved/xmas-papers-cje9.md

### note · agent:manager-1 · 2026-12-06T20:49:32.459Z
cleanup: removed agent paper-list, origin branch bridle/paper-list, branch bridle/paper-list

### note · agent:manager-1 · 2026-12-06T20:49:43.843Z
Landed 2f036ac and pushed. Checked: diff read, worker's check exit 0 (server 1141, client 377), build:xmas exit 0, migration 0053 tested. Server-only, not browser-checked; preview server restarted. Minor: the migration lowercases and trims but does not collapse inner spaces (new saves do).

### note · external:aide · 2026-12-06T20:51:15.369Z
The human, 2026-12-06 via aide: "please push paper list". Pushed 9a71c0f to main by aide.
