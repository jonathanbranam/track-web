---
id: tw-cxwq
title: "Gifts: new client app for tracking Christmas gifts"
kind: feature
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The human, 2026-11-28 ~7:15 PM ET via aide (verbatim): "New project needed: christmas gft tracking work."

Aide asked whether it should be a new track-web client app or a separate bridle project; the human had no preference, so it goes with aide's recommendation: a new track-web client app (e.g. gifts.branam.us). It reuses the shared login, people/groups and the SQLite backend.

First step: a short design brought back to the human before building. It should cover:
- what is tracked: recipients, gift ideas, budget per person, status (idea / bought / wrapped / given), cost, where bought
- private to the user, or shared with a group (e.g. a household), and hiding gifts from the people receiving them
- one Christmas or per year
- the minimum to be useful this season (Christmas is 2026-12-25)

Then follow CLAUDE.md's "Keep in sync" list for a new app (Caddyfile, Caddyfile.local, package.json, dev-ports.json, build-deploy.sh, dev-local.sh, openapi.yaml, llm-context.md, DirectoryPage APPS, README) and add the app to the trial scope.
