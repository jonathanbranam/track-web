---
id: tw-75gq
title: "Xmas admin gift page: change status by dropdown with autosave; wrapping paper only on the edit page"
kind: fix
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T22:52:43Z
---

The human, 2026-12-05 via aide (verbatim): "when I'm viewing a present as admin, for some reason there's a box that's talking about retiring the gift. It's right on the main page, and I can do it immediately, which feels a little bit odd. I didn't test it, but I assume there's a confirmation before any of that. Also, the wrapping paper dropdown is inside of the box that says "Retire Present," which doesn't make any sense to me. That should just be on the edit page. I think I would like to be able to change the status of a present without going to the edit page, so let's make that dropdown work. You work on the admin page and make it autosave. If I change the dropdown, just save it, and then I'll look through the other buttons. I feel like there are a few too many buttons on the main page, but otherwise it's looking fine."

(Aide checked: Retire present already asks for confirmation via window.confirm in client-xmas/src/admin/retireGift.ts. The paper dropdown the human saw is PaperField inside TagPanel, the "Replace tag / Link a tag" box, next to "Retire tag only".)

## The ask

On the admin gift view (client-xmas/src/admin/GiftDetail.tsx):
1. Status is a dropdown right on the view (not only on Edit). Changing it saves at once (autosave), with a small "Saved" or error indication; no Save button.
2. Remove the wrapping paper field from the tag box (TagPanel) on the gift view. Paper is set on the Edit page only. Linking or replacing a tag keeps the gift's current paper.
3. Keep the Retire confirmation. Do not otherwise rearrange the buttons yet; the human will review the rest.
4. Check at iPhone width in a browser on a throwaway instance (rule dev-servers).
