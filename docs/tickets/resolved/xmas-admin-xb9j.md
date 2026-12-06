---
id: tw-xb9j
title: "Xmas admin Gifts list: keep every filter in the URL so Back restores it"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T22:29:27Z
---

## The ask

The human, 2026-12-06 ~4:40 PM ET via aide (verbatim): "can we have the search dropdowns and search box saved as # URL params so when I navigate back the settings are saved please"

Today `client-xmas/src/admin/GiftListPage.tsx` already keeps **Person** (`person`) and the **search box** (`q`) in the URL query (`useSearchParams`, `replace: true`). **Status** (`useState(ALL_GIFTS)`) and **Show retired** (`useState(false)`) are plain state, so they reset when you open a gift and go Back.

The ask:
- Put Status and Show retired in the URL the same way as Person and q (e.g. `status=<value>`, `retired=1`), omitted when at the default (All / off), with `replace: true` so typing and picking don't pile up history entries.
- Going Back from a gift (`/gifts/:id`) to the list restores all four controls and the filtered list.
- Default chosen by the aide: query params (`?status=...`), matching the existing `person`/`q`, rather than `#` hash params. Both survive Back; the human said "#", so mention this choice in the report.
- Check in a browser at phone size (390x844): set all four, open a gift, press Back, all four are kept; reload keeps them too.
