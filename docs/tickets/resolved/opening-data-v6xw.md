---
id: tw-v6xw
title: "Xmas opening 1: gift size, open-after, opened at/by (admin)"
kind: feature
created: 2026-12-13
created_by: external:orchestrator
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-d64k]
parent: tw-d64k
resolved: 2026-12-13T12:21:47Z
---

## The ask

Slice 1 of 3 of the present-opening mode (parent tw-d64k, which has the human's words and the
agreed design; read it first). This slice is the data and the admin editing only; no player UI.

- New gift fields: `size` (S / M / L, nullable), `open_after` (one earlier gift's id, nullable),
  `opened_at` and `opened_by` (nullable). A migration, tested on scratch data only; never reset or
  reseed the preview (rule dev-servers).
- Admin gift page and gift form: edit size and open-after (pick the earlier gift by box ID and
  paper; a box has no recipient on it). Refuse an open-after chain that loops back to itself.
- Admin gift page: shows opened at/by when set, with Undo that clears both.
- API: the admin gift endpoints carry the new fields; `openapi.yaml` updated.
- Status stays the buying-to-wrapping pipeline; "opened" is not a status.

Check: route tests for the fields, the loop refusal and undo; `just check` green; the manager
looks at the gift page at phone and desktop widths.
Model: Sonnet (migration and API). Out of scope: the opening phase switch and all player screens
(slices 2 and 3).
