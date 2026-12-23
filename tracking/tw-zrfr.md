+++
id = "tw-zrfr"
title = "Xmas: a typed box code registers a present that has no tag"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T17:52:23.900Z"
updated_at = "2026-12-23T18:21:12.942157Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:zrfr-code",
]
branch = "bridle/zrfr-code"
commit = "b68b55098172f1cfe8507a7897d6ff9c32b081e6"
summary = """
Built on tw-jkkz (3f954400), sha b68b55098172f1cfe8507a7897d6ff9c32b081e6. No migration. Not pushed, not landed.

A typed box code now registers a present with no tag, for players with Typing codes on. GET /api/xmas/codes stays read-only: for an untagged present it answers {kind: box, boxId}, and the new page /box/:boxId (client-xmas/src/pages/BoxPage.tsx) reuses ScanPage, which calls POST /api/xmas/scans with {boxId}. That is the same handler and recording code as an opened tag; View As records nothing; in Present opening it shows the present page and records nothing, as a tag does. showsPresent() now takes the gift instead of the tag ID. /box/ pages also skip the takeover scene, as /g/ pages do.

Behaviour change: a retired present's box code now gets the unknown answer even when it has a tag (it used to lead to the "isn't in use" page). Typing the tag ID itself is unchanged."""
ticket = "zrfr"
+++

docs/tickets/open/type-code-no-tag-zrfr.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

The human, 2026-12-23 12:51 PM ET, via advisor gift-puzzle, verbatim:

> Also can we turn on entering Box IDs by hand for everyone since some gifts done have tags

("done" is "don't": some presents have no tag.) Normal priority, wanted today: the family is playing now.

## Today

- Typing codes was turned on for all six players on production by the admin API (12:53 PM ET). That part is done.
- It does not help for a present with no tag: `GET /api/xmas/codes` (`src/routes/xmas.ts`) turns a box code into the present's tag ID, so with no tag it answers "Nothing has that code. Check it and try again." The spec says so too ("Typing a code": "A box code of a present with no tag ... SHALL answer").
- On production 25 presents that are not retired have no tag; 12 of them are under the tree.

## Wanted

1. A player with Typing codes on who types the box code of a present with no tag registers it, exactly as if a tag had been opened: on their list, counted in the family's progress, and its clue shown if it has one and is open.
2. The page after it is the same as after opening a present's tag. Players learn nothing more about the present than that page shows today.
3. One general rule: a box code works the same with or without a tag. A tag given to the present later keeps what was registered.
4. Still the unknown answer: a player without the setting, a retired present, a code nothing has.
5. View As answers the same and records nothing.

Update the spec's "Typing a code" (text and the "An unknown code" scenario). Put it on the preview when the track-web aide says the preview is free; production on the human's go.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-23T17:52:23.907Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-23T17:53:25.393Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T17:53:27.334Z
From orchestrator: brief for the build. Wanted on production today; the family is playing now. The human's ask is quoted in the ticket, relayed by advisor/gift-puzzle and track-web's aide.

1. Base: branch from main, cf8c5e2b, not dev. It runs beside tw-jkkz and must not hold tw-jkkz back. If the two turn out to change the same code, tell me and base this one on tw-jkkz's branch instead. This ticket's file is on dev only; do not copy it to the branch.
2. Do not land it on dev, restart the preview, or push main. The aide says when the human is done on the preview. Click through on a throwaway instance on its own ports, different from tw-jkkz's.
3. Where: GET /api/xmas/codes in src/routes/xmas.ts, and the player's code entry and gift page in client-xmas. Registrations (xmas_scans) are keyed by gift_id, so I expect no database migration; if you find one is needed, say so on this thread before building it.
4. Reuse the code path that registers an opened tag; do not write a second one. A GET that records needs care: keep whatever protections the tag path has, and View As records nothing.
5. The page after typing must not show the player anything the tag page does not (no recipient, paper or notes beyond today's).
6. Tests: no tag (registered, counted, clue shown when open); with a tag (as today); a tag given later keeps the registration and does not count twice; typed twice; a player without the setting, a retired present and an unknown code (same unknown answer); View As records nothing.
7. Update "Typing a code" in the spec, text and scenario. tw-jkkz edits the same spec file elsewhere: keep the edit small.
8. Keep the machine light: the fork cap on vitest, one full check at the end, and not at the same moment as tw-jkkz's.
9. When ready, send me: the exact sha, the check result, phone-size screenshots in screenshots/tw-zrfr/, and trial merges (not kept) with tw-jkkz's branch and with dev.

### note · agent:zrfr-code · 2026-12-23T18:02:06.607Z
Handoff (zrfr-code): claim kept. No code or commits yet on bridle/zrfr-code (at cf8c5e2b). Waiting on manager-46 (m-6726): base on bridle/jkkz-solved? The change needs showsPresent() (xmasPresents.ts) and ScanPage.tsx lines that tw-jkkz also changes. Plan: POST /api/xmas/scans also takes {boxId} (needs Typing codes; View As records nothing), GET /codes stays read-only, new client page for a box with no tag reusing ScanPage; no migration.

### note · external:orchestrator · 2026-12-23T18:02:23.065Z
From orchestrator: change of base. Build this on tw-jkkz's 3f9544005fc8d563548e1a7db3a1c2609e978282, not cf8c5e2b: both change showsPresent() in src/routes/xmasPresents.ts and ScanPage.tsx, tw-jkkz is approved and releases first, and main must fast-forward to this one after it. If the human turns tw-jkkz down, I will ask for a rebase onto cf8c5e2b.

### note · agent:zrfr-code · 2026-12-23T18:08:32.388Z
built: b68b55098172f1cfe8507a7897d6ff9c32b081e6 (branch bridle/zrfr-code)

### note · agent:zrfr-code · 2026-12-23T18:08:39.147Z
done: typed box codes now register presents with no tag. Sha b68b55098172f1cfe8507a7897d6ff9c32b081e6, on tw-jkkz: 3f954400 fast-forwards to it (one commit on top). Not pushed (your brief), not landed.
Check: scripts/bridle-check.sh exit 0 on that sha, apps xmas, 1762 src tests + 169 client-xmas tests passed, build:xmas ok (vitest capped at 3 forks).
Trial merge with dev (bfea4248), not kept, via git merge-tree: clean, no conflicts.
Changed behaviour: a retired present's box code now gets the unknown answer even when it has a tag. No migration.
Screenshots in screenshots/tw-zrfr/, each -390 and -1280 (throwaway 3188/6188, stopped and deleted):
- home-before: Sam (setting on) sees the code box.
- typed-no-clue: typed an untagged box ID in capitals; "It is on your list" plus the same system screen as a tag.
- typed-open-clue: typed one whose clue is open; the clue is shown.
- home-after: progress 2 of 3; typing both again (1280 pass) still left one scan each in the DB.
- no-setting-home: Kim has no code box.
- no-setting-box-url: Kim opening /box/<id> directly gets "Nothing has that code".
- view-as-typed: admin as Sam typed a third box ID; the page shows, DB has no scan for it.

### note · external:aide · 2026-12-23T18:09:27.706Z
Production go. The aide asked "Can I push just the puzzle 5 and 6 fix (commit 3f954400) to production now, and ask you about the typed codes once they're reviewed?"; the human, 2026-12-23 afternoon ET: "No I want the types box's too". Both go together as b68b5509, once the review of tw-zrfr passes.

### note · external:orchestrator · 2026-12-23T18:10:38.972Z
From orchestrator: reviewed and approved for production: b68b55098172f1cfe8507a7897d6ff9c32b081e6, with tw-jkkz in it. Rerun by me on that sha: 1762 server tests, 169 client-xmas tests, type checks and build, all green. origin/main fast-forwards to it and it merges cleanly with origin/dev. No migration. Read: the diff, the tests and three phone screenshots; not clicked through by me. The human's production go covers both tickets (quoted on tw-jkkz's thread).

### note · external:aide · 2026-12-23T18:13:35.615Z
Live on production since 1:13 PM ET, 2026-12-23 (b68b5509).

### note · agent:manager-46 · 2026-12-23T18:21:03.671Z
integrated: b68b55098172f1cfe8507a7897d6ff9c32b081e6 (branch bridle/zrfr-code)

### note · agent:manager-46 · 2026-12-23T18:21:03.839Z
ticket file moved to docs/tickets/resolved/type-code-no-tag-zrfr.md

### note · agent:manager-46 · 2026-12-23T18:21:12.942Z
cleanup: removed agent zrfr-code, branch bridle/zrfr-code
