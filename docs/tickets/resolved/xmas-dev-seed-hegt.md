---
id: tw-hegt
title: "Xmas: dev seed script that clears and re-seeds the gift site"
kind: chore
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T16:21:26Z
---

## The ask

The human, 2026-11-29 (to aide): "I would be happy if there's a seed script for dev that is specifically about just setting up this site, and that we could run to clear and set up the site appropriately. It seems to be fine right now ... If it's helpful, I'm happy to have that built for testing. Alice and Bob is fine for the moment until we build more of the site."

Today scripts/preview.sh seeds only logins (preview/player/alice/bob) and the Branams group; the gift examples the human saw on the preview were made by hand during reviews and are lost on a fresh database.

Build one script, e.g. `npm run seed:xmas` (scripts/seed-xmas.*), that against a given `SQLITE_PATH`:
- **clears** the xmas tables only (tags, gifts, assignments, scans, retirements; nothing outside xmas),
- **seeds** a believable small set: a batch of generated tags; gifts assigned to the seeded players (alice, bob, player) with box IDs, a few unassigned/blank tags, one retired tag and one retired present, and some scan history,
- is idempotent (run twice = same state), and prints what it did.

Safety: refuse to run without an explicit `SQLITE_PATH` (never default to data.db silently), and refuse when NODE_ENV=production or the path looks like the production DB. Optionally have scripts/preview.sh call it on a fresh preview DB.

Document it in docs/xmas/ (or the README Utilities list). Done when it runs on a throwaway DB and the admin and player pages show the seeded data (screenshots to /tmp/track-verify/). Low priority: the site works as is.
