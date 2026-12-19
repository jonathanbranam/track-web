---
id: tw-sny4
title: "Admin: create a read-only API token on the Tokens page"
kind: feature
created: 2026-12-19
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-w4aj]
resolved: 2026-12-19T22:02:09Z
---

## The ask

On the Admin site's API Tokens page, let the user create a read-only token, and show which tokens are read-only. Filed by the aide for the human, 2026-12-19.

### The human's words, 2026-12-19 (verbatim)

> I should be able to create a read-only token on the web UI admin page; please make a ticket and update that

### Today

The server already does this (tw-w4aj, live on production): `POST /api/auth/tokens` takes `readOnly`, and `GET /api/auth/tokens` returns it for each token. The admin CLI has `tokens:create --read-only`. The web page (`client-admin/src/pages/TokensPage.tsx`, and `api.tokens` and `ApiToken` in `client-admin/src/api.ts`) has only a label and the days, so every token made there can write.

### What to build

- A "Read-only" checkbox in the Create token form, off by default, with a short line saying what it means: the token can read but not change anything. It is sent as `readOnly`, and cleared after a token is created, as the label is.
- The new-token box says when the token just made is read-only.
- Each read-only token in the list is marked "read-only". The others look as they do now.
- Client only: no server, API or migration change is expected. An existing token can't be switched; make a new one and revoke the old.

### Done when

- Checked in a browser on a throwaway instance: a token made with the box ticked is marked in the list, can `GET`, and is refused (403) on a `POST`; one made without it works as before.
- Screenshots at phone and desktop width of the form and the list.
- On dev and the preview, data kept. To production on the human's go.
