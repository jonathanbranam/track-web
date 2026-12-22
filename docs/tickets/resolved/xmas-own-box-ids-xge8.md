---
id: tw-xge8
title: "Xmas: set a present's box ID ourselves"
kind: feature
created: 2026-12-22
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-wzg6]
resolved: 2026-12-22T16:58:11Z
---

## The ask

The admin can choose a present's box ID, on the site and over the API, for a new present and for one that exists. Filed by advisor xmas for the human, 2026-12-22. Not urgent, but wanted while the finale is being built (before Thu 12/24).

### The human's words, 2026-12-22 (verbatim)

> Box ids also need to be settable by us in the admin and API. They should be constrained to the same alphabet as current box IDs

### Today

Every box ID is made by the app when the present is created (`insertGift` in `src/repositories/sqlite/xmas.repository.ts`) and can never change. Chosen gift and clue tag IDs came with tw-wzg6; its check for taken IDs already covers box IDs.

### What to build

**API**

- `POST /api/xmas/admin/gifts` takes an optional `boxId`. Left out, null or blank: the app makes one, as now.
- `PATCH /api/xmas/admin/gifts/:id` takes an optional `boxId`. Left out: unchanged. Null or blank: 422, as a present always has one.

**What a box ID may be**

- Only the letters and digits the app uses for box IDs, `XMAS_ID_ALPHABET` in `src/utils/xmasIds.ts`: `abcdefghjkmnprstvwxyz348`. So no I, L, O, Q or U, no digit but 3, 4 and 8, no dash. Take the set from the constant, don't copy it.
- Exactly 4 characters (`XMAS_ID_LENGTH`). The human, 2026-12-22: "Length four. They should be indistinguishable from other box IDs". So nothing on the site or in the API marks an ID as chosen. Trimmed, matched ignoring case, stored in lower case and shown in capitals, as now.
- Anything else is 422, naming what is wrong (the length, or the characters that are not allowed) and listing the ones that are.

**Duplicates**

- Refused with 409, saying what has it: another present (retired ones too), a gift tag or a clue tag. Same check as tw-wzg6: exact match, ignoring case. Saving a present with the box ID it already has is fine.
- An ID that is only similar to another is allowed, after a warning (next section).

**Too similar: a warning, not a refusal**

- The human, 2026-12-22: "And issue a warning if the chosen ID is "too similar" to an existing ID using the same logic".
- Then: "Idk if this is hard to do but some letters are clearly different while others are easy to mistake. I don't mind having STAX and STAA but R and B and 8 are similar". This replaces "the same logic" for the warning:
- Two IDs of the same length are too similar when every position is either the same or a look-alike pair. So STAR and STAB warn, STAX and STAA don't, and neither do STAR and STXB.
- Look-alike pairs, for capitals written by hand, in one constant beside the alphabet in `src/utils/xmasIds.ts`: B R, B 8, R 8, B 3, 3 8, S 8, P R, C G, E F, H N, M N, V W, V Y, X Y, K X, A 4. A pair is only that pair: E F and C G say nothing about E and C.
- `tooClose` and the IDs the app makes don't change.
- Compared against every gift tag ID, clue tag ID and box ID, retired ones too. On an edit, the present's own current box ID is left out.
- API: a too-similar `boxId` answers 409 with `{ error, similar: [{ id, what }] }` and saves nothing, unless the request has `allowSimilar: true`; then it is saved. A taken ID is refused with or without it.
- Site: it asks before saving, naming each similar ID and what has it: "STAB is easy to misread as STAR (a box ID). Use it anyway?" Yes saves it; no goes back to the form with everything kept. On an edit, this and the change question below are one question, not two.

**Changing an existing one**

- Everything tied to the present stays: its tag, scans, clue, opened mark, open-after and open-together links. The old ID is free again and finds nothing.
- Text the admin typed that mentions the old ID (a clue, a note) is not changed.

**Admin site**

- A "Box ID" field on the New gift form ("Leave blank for a random one") and on a present's Edit form. The allowed characters are listed under it.
- On Edit, saving a changed box ID asks first: "Change box ID ABCD to WXYZ? Write the new ID on the box: the old one will stop working."
- An error shows the server's message and keeps what was typed.

No migration should be needed. Update `openapi.yaml`, `llm-context.md` and `openspec/specs/xmas-gifts/spec.md` (App-owned public and box IDs, Gifts without a tag, and any other text that says a present keeps its box ID).

Not in this ticket: `boxId` in the JSON import.

### Done when

- Server tests, on create and on edit: a chosen ID is set, also from upper case and with spaces round it; a blank one on create gives a random ID; characters outside the alphabet, a dash, and 3 or 5 characters refused; taken by a present, a retired present, a gift tag or a clue tag refused, with nothing changed or created; saving the same ID is fine; an ID that differs from a box ID, a gift tag and a clue tag only by look-alikes (one position, and two) gives the warning and saves nothing, and is saved with `allowSimilar`; one clearly different character gives none (STAX and STAA); `allowSimilar` does not get past a taken ID; an edit is not warned about the present's own old ID; after a change the present is found by the new ID and not the old, with its scans, clue, opened mark and links kept; a non-admin refused; user 1's API token works.
- Clicked through on a throwaway instance at phone and desktop width, with screenshots: a new present with a chosen ID, a change with its confirm, a refused duplicate, a refused character, and the too-similar warning answered both ways.
- On dev and the preview, data kept. To production on the human's go.
