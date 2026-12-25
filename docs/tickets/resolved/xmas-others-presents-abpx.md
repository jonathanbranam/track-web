---
id: tw-abpx
title: "Xmas: see other people's presents to open, by person"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-tfqe]
resolved: 2026-12-25T14:00:03Z
---

## The ask

In the Christmas app's Present opening, a player's home page lists only their own presents to open. Someone sorting the presents under the tree needs everyone's.

The human, 2026-12-25 (Christmas morning, verbatim):

> Separate ticket: Esther wants to help sort the gifts out; would there be an easy change to default show only your gifts, but add a button for other people they can tap to see other people's gifts as well?

## What to build

On the home page list (`client-xmas/src/player/OpeningList.tsx`, fed by `GET /api/xmas/presents` in `src/routes/xmasPresents.ts`), in Present opening only:

- It opens on the viewer's own presents, as today.
- Above the list, a row of buttons, one per person with how many they have left, e.g. "Me 4", "Bob 3", "Alice 5". Tapping one shows that person's presents to open in place of one's own; "Me" goes back. The one showing is marked. The row wraps on a phone.
- Everyone who has presents to open gets a button: the family, Dad, the dogs, and "No recipient" when there are any. Presents for Everyone are in each player's own list already, and get their own "Everyone" button too. Someone with none left has no button, except "Me".
- Another person's list looks and is sorted just like one's own: paper, box ID, size, and the order and open-together marks from tw-tfqe.
- The heading says whose list it is, e.g. "Bob's presents to open (3)".
- Prev and Next on a present page (tw-tfqe) follow the list it was opened from, and going back returns to that person's list.

## Rules

- Outside Present opening nothing changes: no buttons, and the server sends nothing about anyone else's presents. There a player sees only what was unlocked early for them.
- The same people as today may see it: the family and the admin; View As shows what that player gets.
- Which presents count as "to open" does not change.

No migration.

## Checks

- Server tests: another person's list in Present opening; dogs, Everyone and no recipient; nothing about others in Pre-launch or Games on, also with a present unlocked early; refused outside the family.
- A browser check at phone width on a throwaway instance: switch between people, open one, Prev and Next, and back.
- Update "Present opening" in `openspec/specs/xmas-gifts/spec.md`, and `openapi.yaml`.

## Landing

- It builds on tw-tfqe (same list and route), so start from it. It must not hold up tw-tfqe, tw-d7tt or tw-rmtc.
- Merge to `dev` and restart the preview, unless the human is testing there at that moment (rule dev-servers). Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
