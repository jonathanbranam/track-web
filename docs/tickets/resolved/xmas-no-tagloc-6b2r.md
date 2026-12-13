---
id: tw-6b2r
title: "Xmas: remove the gift tag location field"
kind: chore
created: 2026-12-13
created_by: external:advisor
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-13T15:55:26Z
---

## The ask

Remove the gift "tag location" field from the Christmas site, everywhere, and drop its column.

The human, 2026-12-13 (verbatim):

> Oh, so I didn't end up needing the tag location field. I put a sticker on the outside of the box marking the location of every tag, so that could be removed, and just drop the contents of it from the database. There's no data in any of them.

## What to remove

- `xmas_gifts.tag_location`: a new migration drops the column (`ALTER TABLE ... DROP COLUMN`).
  The human says no gift has a value; the migration may simply drop it.
- Server: `src/repositories/sqlite/xmas.repository.ts`, `src/repositories/interfaces.ts`,
  `src/routes/xmas.ts` (admin create/edit schemas and responses) and their tests.
- Admin client: `client-xmas/src/admin/` `api.ts`, `GiftDetail.tsx`, `GiftCard.tsx`,
  `GiftForm.tsx`, `logic.ts` and `logic.test.ts`.
- Docs: `openapi.yaml`, `llm-context.md`, and the spec's "Tag location" requirement in
  `openspec/specs/xmas-gifts/spec.md` (REMOVED in the change's delta).
- Leave `src/db.migration.test.ts` and the original migration that added the column as they are;
  migrations are history.

Do not reset or reseed the preview's content (rule dev-servers).
