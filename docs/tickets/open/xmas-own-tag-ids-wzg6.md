---
id: tw-wzg6
title: "Xmas: make gift and clue tags with our own IDs"
kind: feature
created: 2026-12-22
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
---

## The ask

The admin can make gift tags and clue tags with IDs they choose, on the site and over the API. A taken ID is rejected. Filed by advisor xmas for the human, 2026-12-22. Wanted for building the finale, so on production well before Thu 12/24.

### The human's words, 2026-12-22 (verbatim)

> Something else we need: admin and api ability to creat gift and clue tags with our own IDs. This will make the finale easier to build. The system should reject duplicates

### Today

Every ID is made by the app: 4 random characters (`generateXmasId` in `src/utils/xmasIds.ts`). `POST /api/xmas/admin/tags` takes only `count`, and `POST /api/xmas/admin/clue-tags` takes nothing. The spec says the admin may type only an ID the app made.

### What to build

**API**

- `POST /api/xmas/admin/tags` also takes `{ ids: ["star1", "star2"] }`, instead of `count`, and answers as it does for a batch.
- `POST /api/xmas/admin/clue-tags` also takes `{ ids: [...] }` and answers `{ tags: [...] }`, each as in `GET /admin/clue-tags`. With no body it works as now.
- 1 to 200 IDs. All or nothing: if any is refused, none is made.
- `count` and `ids` together: 422.

**What an ID may be**

- 2 to 20 letters and digits. Trimmed and stored in lower case. That is what every page and route that takes a typed ID or a tag link accepts already. No spaces, hyphens or other characters (422, naming the bad ones).

**Duplicates**

- Refused with 409, naming each taken ID and what has it: a gift tag (retired ones too), a clue tag, or a present's box ID. Compared ignoring case. The same ID twice in one request is refused too.
- Only an exact match is a duplicate: `star1` and `star2` are both fine. The "2 positions apart" rule stays for IDs the app makes, which must also keep clear of the chosen ones.

**Admin site**

- Tags page, in "+ Add gift tags": a box "Or type your own IDs" (one per line, or separated by spaces or commas) and a button "Make these tags".
- The same for clue tags, on the Tag puzzles page beside the button that gets a new clue tag. A clue tag made there is added to the puzzle being edited, as a new one is now.
- An error shows the server's message and keeps what was typed.

**After that** a chosen ID is an ordinary tag: its URL, writing it, linking it to a present, tag puzzles, the finale's games, retiring and deleting all work as for any other. "Delete all blank tags" would delete an unwritten one that nothing uses, as now.

No migration should be needed. Update `openapi.yaml`, `llm-context.md` and `openspec/specs/xmas-gifts/spec.md` (App-owned IDs, tag batches, Clue tags).

Not in this ticket: choosing a present's box ID; renaming an existing tag.

### Done when

- Server tests, for gift tags and clue tags: made with the chosen IDs; upper case and spaces cleaned up; refused when taken by a gift tag, a retired tag, a clue tag or a box ID, and when listed twice; one bad ID in a list makes none; bad characters and lengths refused; a non-admin refused; user 1's API token works; `count` and the empty clue tag request work as before.
- A chosen gift tag opens at `/g/<id>` and a chosen clue tag at `/c/<id>`, and both are accepted in a finale game that takes tags.
- Clicked through on a throwaway instance at phone and desktop width, with screenshots: both forms, and a refused duplicate.
- On dev and the preview, data kept. To production on the human's go.
