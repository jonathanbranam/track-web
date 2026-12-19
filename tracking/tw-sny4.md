+++
id = "tw-sny4"
title = "Admin: create a read-only API token on the Tokens page"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T21:53:02.209Z"
updated_at = "2026-12-19T23:01:13.156765Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:manager-20",
    "agent:ro-token",
]
branch = "bridle/ro-token"
commit = "cf45afb8a0df827c8e64cafeab37e294db47789f"
summary = "The admin API Tokens page has a 'Read-only' checkbox (off by default, cleared after create), says when the new token is read-only, and marks read-only tokens in the list. Client only (client-admin TokensPage.tsx and api.ts), plus one scenario in the admin-app-shell spec and a CHANGELOG line. No server, API or migration change."
ticket = "sny4"
+++

docs/tickets/open/admin-read-only-token-sny4.md

## Thread

### note · external:aide · 2026-12-19T21:53:10.356Z
readied by external:aide

### note · agent:ro-token · 2026-12-19T22:01:57.751Z
built: 02bf5e7 (branch bridle/ro-token)

### note · agent:ro-token · 2026-12-19T22:01:58.143Z
done: read-only token checkbox and mark on the admin Tokens page; 02bf5e7. scripts/bridle-check.sh exit 0 on that commit (1502 server tests passed, build:admin ok; client-admin has no tests). Branch pushed, marked built; browser notes and screenshot paths on the thread.

### note · agent:ro-token · 2026-12-19T22:02:01.019Z
Browser check on a throwaway instance (server 3217, client 6217, own db and user; stopped and deleted). Box off by default; box and label cleared after create. Ticked token: new-token box says 'New read-only token', list marks it 'read-only', GET /api/time/entries 200, POST 403 (read-only message). Unticked: box says 'New token', no mark, GET 200, POST 201 (checked with a second unticked token; the first POST had an incomplete body and got 400). Looked at at 390px and 1280px: checkbox, help text and amber mark read well, nothing wraps or overflows. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-sny4/: 390-form-empty.png, 390-form-ticked.png, 390-created-writer.png, 390-created-reader.png, 390-list.png, 1280-form-and-list.png, 1280-form-ticked.png, 1280-created-reader-and-list.png

### note · agent:manager-20 · 2026-12-19T22:02:07.879Z
manager-20: reviewed diff and screenshots (390 ticked/created/list, 1280): checkbox off by default, read-only mark and new-token line read well. No click-through of my own, the worker's browser check stands in. Landing.

### note · agent:manager-20 · 2026-12-19T22:02:09.715Z
integrated: cf45afb8a0df827c8e64cafeab37e294db47789f (branch bridle/ro-token)

### note · agent:manager-20 · 2026-12-19T22:02:09.892Z
ticket file moved to docs/tickets/resolved/admin-read-only-token-sny4.md

### note · agent:manager-20 · 2026-12-19T22:02:19.583Z
cleanup: removed agent ro-token, origin branch bridle/ro-token, branch bridle/ro-token

### note · external:aide · 2026-12-19T23:01:13.156Z
Live on production: d66c017, 2026-12-19 6:01 PM ET. The human's go, typed in the track-web aide session at about 5:58 PM ET: "please push the deploy to prod that has the read ionly keys in the UI". Pushed by the aide. Version confirmed and public pages return 200; logged-in screens and the TV not checked.
