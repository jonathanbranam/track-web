---
id: tw-uup6
title: "Xmas admin: add Josiah to recipients; New present button that takes a typed tag ID"
kind: fix
created: 2026-11-29
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-11-29T01:50:37Z
---

## The ask

The human, 2026-11-28 ~9:00 PM ET via aide (verbatim): "Josiah is missing from recipient. but anyway. Also let's just have a button to create the new present, might as well. Can a URL reader show the URL or does it always open it? I might want to just read the URL / ID using my phone and then type it in on a computer. That shoudl work"

1. **Josiah:** add Josiah to the recipients. The list is hardcoded as `FAMILY` in `client-xmas/src/admin/logic.ts` (Tiffany, Judah, Sam, Zeal, Esther); the advisor's brief left him out. Check the server doesn't also restrict the names. Josiah is also a player.
2. **New present button (admin):** on the admin Gifts page, a **New present** button. It asks for a tag ID or tag URL, typed by hand (the human reads the tag with a phone NFC reader app and types it on a computer). Accept the bare ID or a full `https://xmas.branam.us/g/<id>` URL, case-insensitive, trimmed. A blank tag goes to the existing New present flow (the same one as scanning, `/g/<id>`); an assigned tag opens that gift; an unknown ID says "no such tag" and doesn't create one.
   Players never see or type public IDs (unchanged from tw-cv98).

Lands on dev; production needs the human's push.

related: tw-cv98, tw-cuv7
