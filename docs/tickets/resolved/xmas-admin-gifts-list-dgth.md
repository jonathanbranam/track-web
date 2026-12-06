---
id: tw-dgth
title: "Xmas admin Gifts list: forgiving search (typos, word splits, ranked results, ID jump, kept on return)"
kind: feature
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T20:30:05Z
---

## The ask

The human, 2026-12-06 ~3:20 PM ET (verbatim):

> next is some improvements to the search to make it work easier for me; please make more suggestions but I'd like at least:
>
> 1. fuzzy search with like edit distance or something; help me with small typos
> 2. splitting on word boundaries and more ease there. searching for "one punch" should match "one-punch"
> 3. the results should order by match closeness, doesn't have to be exact.
> 4. anything else you think to make it easier for me

Aide proposed items 1-10 below, recommending 1-8. The human: "sure, that all seems like good improvements I agree; go". So build 1-8; 9 and 10 are out of scope.

Today `filterGifts` (`client-xmas/src/admin/logic.ts`) is a plain case-insensitive substring over boxId, publicId, note, paper, recipient and notes.

1. **Typos forgiven.** Edit distance (Damerau-Levenshtein or plain Levenshtein): up to 1 for query words of 4+ letters, 2 for 8+, 0 for shorter. Box and tag IDs (4-letter codes) match exactly only.
2. **Word splits and punctuation ignored.** Normalize case, punctuation, hyphens and diacritics. "one punch", "one-punch" and "onepunch" all match each other (compare both word by word and with spaces removed).
3. **Ranked results.** Exact matches first, then prefix or word-start matches, then typo matches. Ties keep the current order.
4. **Multi-word AND across fields.** Every query word must match some field, not necessarily the same one ("socks alice" finds the socks whose recipient is Alice).
5. **ID jump.** A query equal to a box ID or tag ID puts that gift first.
6. **Tag location** (the new field, tw-tpq6) is searched too.
7. **Kept on return.** The search text and the person filter live in the URL query string, so opening a gift and going Back restores them.
8. **Clear button and count.** A clear (×) control in the search box and a count such as "3 of 67".
8b. **Enter opens the first match.** Pressing Enter in the search box opens the top-ranked gift (no-op when nothing matches). The human, ~3:30 PM ET (verbatim): "also ENTER should open the first match".

Not in scope: 9 (`/` to focus search) and 10 (highlighting matches).

Notes:
- Pure client-side logic; put it in `logic.ts` with unit tests (`client-xmas` tests run in `npm test`) covering the typo limits, "one punch"/"one-punch"/"onepunch", the exact-only IDs, multi-word across fields, and ranking order.
- No new dependency needed; a small edit-distance function is enough (a few hundred gifts at most).
- Browser-check at desktop width and 390x844.
