---
id: tw-tpq6
title: "Xmas admin gift page: link or replace a tag by typing its ID, not only by scanning"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The human, 2026-12-06 ~2:05 PM ET (verbatim):

> edit: to the site; I want to be able to link a tag by typing instead of scanning b/c I may do some of this on my laptop and I wrote the tag IDs directly on the tag stickers.

What to do (admin gift page, `client-xmas/src/admin/TagPanel.tsx`, both "Link a tag" and the collapsed "Replace tag" block):

- Next to "Scan tag now", add a text field for the tag ID with a "Link" button. Enter submits too.
- The ID is the one written on the sticker: the short code in the tag's URL (`/g/<id>`, for example `djxa`). Ignore case and surrounding spaces. A pasted full tag URL should work too.
- Use the same rules as linking by scan: an unknown ID, or a tag already on another gift, gets a clear message and changes nothing. Reuse the server path the scan flow ends in (or a small admin endpoint beside it), so the two can't disagree.
- Works on a laptop browser. Browser-check at desktop width and at 390x844.
- If an endpoint is added or changed, update `openapi.yaml`.
