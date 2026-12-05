---
id: tw-dajm
title: "Xmas: Mom/Dad as recipient names everywhere; extra themed names in the broken-page flicker"
kind: fix
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-uxrg]
resolved: 2026-12-05T21:57:09Z
---

The human, 2026-12-05 via aide, on the broken-system page's flickering Recipient field (tw-uxrg):

- "If you do option A, someone will watch that page for 5 minutes and notice the only name missing. Definitely option B. All the names should come by, including me." (Option A was leaving the gift's real recipient out of the flicker. Today's code already cycles every recipient for every gift via `listRecipients()`, which is right; keep it that way and never filter by the scanned gift.)
- "Actually, I prefer Mom and Dad instead of Jonathan and Tiffany ... Including Lola and Beckett is even better." Then: "Yeah, you can just use mom and dad everywhere."
- "On the glitching page, I think we should include even funnier elements as well. Let's think of a list of names that would figure into our theme here and include those. Let's include Hal. We don't want to include any answers ... maybe a Christmas theme would be funny. We could add Grandma, Linda, and Robert."
- On "It is on your list." above the broken page: keep it. It is the player's confirmation that the scan saved (aide recommendation after the human's "people should be able to scan gifts and add them to their list and know exactly how many list gifts they've scanned"; the human may revisit).

## The ask

1. Recipients: Jonathan (user 1) shows as "Dad" and Tiffany as "Mom" everywhere in the xmas app (admin gift lists, filters, pickers, JSON import accepts them, and the flicker). Do it inside xmas (a label for the recipient), not by changing users' display names, which other apps share. Lola and Beckett stay.
2. Flicker extras: an admin-editable list of extra names (beside the existing names and lines settings) that the Recipient flicker cycles through along with the real recipients. These are decoys only, never recipients. Default list (placeholder; the human will prune it in admin, and must be able to remove any):
   Grandma, Linda, Robert, Hal, Santa, Mrs. Claus, Rudolph, Frosty, Jack Frost, Krampus, The Grinch, Tiny Tim, Ebenezer, An Elf, Skynet, Clippy, root, admin, NULL, undefined, ERROR, ???
3. The flicker never depends on which gift was scanned.
4. Check at iPhone width in a browser on a throwaway instance (rule dev-servers).
