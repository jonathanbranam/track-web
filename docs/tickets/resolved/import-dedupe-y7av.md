---
id: tw-y7av
title: "Xmas admin JSON import: skip gifts whose name and recipient already exist"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-64fn]
resolved: 2026-12-06T01:09:04Z
---

The human, 2026-12-05 via aide (verbatim): "for the JSON import, we should have duplicate detection. If the gift name and recipient match then it should be skipped"

## The ask

In the admin JSON gift import (client-xmas/src/admin/ImportGifts.tsx and its server route):
- Skip an entry when a gift with the same name and the same recipient already exists. Compare ignoring case and surrounding spaces; treat the recipient labels as the same person (e.g. "Dad" and the admin's stored name, "Mom" and Tiffany's), as tw-dajm displays them. A gift with no recipient matches only another gift with no recipient.
- Also skip a repeat of the same name + recipient within the same file.
- Retired gifts count as existing (so re-importing the list never brings a retired gift back).
- After import, say how many were added and how many were skipped, and list the skipped ones (name + recipient). Fix the "Added 1 gifts" plural while there.
- Tests for the matching rules. Check at iPhone width in a browser on a throwaway instance (rule dev-servers).
