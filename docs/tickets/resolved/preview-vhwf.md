---
id: tw-vhwf
title: "Preview: seed at least two player logins in a Branams group for testing xmas"
kind: fix
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T02:21:45Z
---

## The ask

The human, 2026-11-29 ~12:05 AM ET via aide (verbatim): "We need some more working options for the local development testing; At least 2 people with logins that I can experiment with."

`scripts/preview.sh` creates only `preview@example.com` / `preview` (user 1, the admin) and `player@example.com` / `player`. The xmas site needs several players to test view-as, recipients and filters, and after tw-vg4z the family is read from the group named "Branams" minus user 1.

1. Seed at least two more players (three players in all is fine), with simple, memorable logins and distinct display names, e.g. `alice@example.com` / `alice` (Alice), `bob@example.com` / `bob` (Bob). Keep the existing two.
2. Seed a group named **Branams**, owned by user 1, with every seeded player as a member (and user 1), so the xmas family list works on the preview.
3. Idempotent like `ensure_user`: a re-run on an existing preview DB adds what's missing and changes nothing else.
4. Print the logins when the preview starts, and list them in `docs/dev-second-instance.md` (or wherever the preview is documented).

Preview/dev only: nothing touches the developer's own database or production.

related: tw-vg4z, tw-6hwr
