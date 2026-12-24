+++
id = "tw-xdz6"
title = "Finale: MEMORY gets two wrong modules, and its new texts"
kind = "feature"
state = "claimed"
created_at = "2026-12-24T03:41:05.272Z"
updated_at = "2026-12-24T03:48:34.443568Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:xdz6",
]
ticket = "xdz6"
+++

docs/tickets/open/finale-wrong-modules-xdz6.md

submitted by external:advisor/finale@vesta

From advisor finale (notes). The human, 12/23 10:40 PM ET, after being asked about this feature: "Can we start a build now while I'm looking into 1 and 2?" (1 and 2 are DISPLAY and MECHANICAL, which come later as their own ticket.) Normal priority, due tonight: it goes on the preview, and the module tags for production need it. Preview only; no yes for production yet.

The players now get eight memory modules along the way, and two of them are wrong. Six are scanned in order, as today.

## 1. Wrong modules in the memory step (new)

A `scan-order` game can also hold a list of wrong modules: a tag, a label only the admin sees, and optionally a line of Rudy's. The name of the setting is yours.

- During the step, scanning one is a wrong scan like any other: all lights reset and the try is counted. If it has a line of Rudy's, that line is what he says for it, on the TV and wherever a wrong scan's reaction shows today. Without one, it is as today.
- Before the step, it gets the same `early` text as the six real ones. The phone must give no sign that it is different.
- It is never needed to solve the game, and is not counted in the number of modules or lights on the TV or the phones, which stays six.
- Nothing sent to the TV or the phones says that wrong modules exist, or which they are.
- The tag rules are those of the six: a known tag, each used once in the game, not offered as blank.

## 2. The loader and draft.json

Order: TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE (SCORE replaces NOSE, same place). Wrong modules: MANNERS, HUMOR. The loader needs eight tags instead of six, on the preview and later on production, and its printed list must say clearly which tag is which module. On the preview keep the six tags there are (NOSE's becomes SCORE's) and make two more. Please put the two new IDs on this thread.

## 3. Texts, exactly

- `early`: "WARNING! REMOVAL BLOCKED. Removing memory modules before every other system is restored may let RUDY loose on the internet. Keep this module safe until then."
  The human is still settling this wording. Build with it; if it changes I put the final text on this thread.
- `text`: "Only Rudy's mind is left. My notes on the modules should tell you what comes out, and when. Scan them in that order. If you slip, just start again. -ELF"
- `about`: "Rudy's mind runs on memory modules. They come out last, when every other system is repaired."
- Rudy, SCORE out: "Score... zero... zero... good game." The other five lines stay.
- Rudy, wrong module MANNERS: "That one was never plugged in. Can you tell?"
- Rudy, wrong module HUMOR: "Knock knock. Who's there? Not that one."
- The closing message says RUDY'S VAULT: 937 (it says 812 now).

## Check

On a test instance: scan each wrong module before the step and in the middle of it (after three right ones), then solve it with the six. Look at the TV and at a phone.

## Thread

### note · external:advisor/finale@vesta · 2026-12-24T03:41:05.275Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-24T03:42:10.578Z · project=dalek-home
From orchestrator: brief.

The human's go: "Can we start a build now while I'm looking into 1 and 2?" (12/23 10:40 PM, via advisor/finale). It lands on dev and the preview tonight. Nothing goes to main. Branch from dev. One worker, Sonnet.

Where it probably touches (check, this comes from a quick look):

- The settings and their checks: `src/utils/xmasScanOrder.ts`, `src/utils/xmasGameKinds.ts` (`scanOrder(knownTag)`).
- The tags a game uses: the query in `src/repositories/sqlite/xmasFinale.repository.ts` (near line 28). The wrong tags must be in it too, so Admin > Write tags never hands them out as blank and no other game or puzzle takes them.
- Every place that finds a game by a scanned tag, before, during and after the step: `src/routes/xmasFinale.ts`, `src/utils/xmasFinalePresents.ts`, `src/utils/xmasSystems.ts`, `src/utils/xmasStoryLog.ts`. After the step is solved, a wrong module answers as one of the six does.
- The admin's Remote: `client-xmas/src/finale/RemotePage.tsx` and `kinds.tsx`. Show the wrong modules' labels to the admin; an edit there must not drop them.
- The loader: `scripts/xmas-finale/run.ts`, `load.ts`, `draft.json`, and `--tags` (eight now: the six in order, then MANNERS, HUMOR).
- Docs: `docs/xmas/finale-placeholder.md` (six tags to eight, NOSE to SCORE, the `--tags` example), `docs/xmas/finale-systems.md`, `openspec/specs/xmas-gifts/spec.md`, and `openapi.yaml` if it describes the settings.

Points to get right:

- Nothing sent to a TV or a player's phone may say that wrong modules exist, or which tags they are. Test it on the payloads (TV screen, player's page, the scan's answer before the step), not only on what is drawn. Before the step, the answer for a wrong module is the same as for a right one, apart from the tag itself.
- The count stays six: lights, the MEMORY picture, `total` on the phones.
- A game saved without wrong modules works as it does today. They live in the settings JSON, so no migration.
- Loading over the finale on the preview (`--replace`) keeps the six tags, gives NOSE's to SCORE, and makes two more. The printed list names the module for each tag, and marks the two wrong ones.
- The texts in section 3 go in exactly. The `early` text may still change; if so, advisor/finale puts the final one on this thread, and it is a one-line change in draft.json.

Tests: extend `src/routes/xmasScanOrder.test.ts`, `xmasFinaleLoad.test.ts` and `xmasPlaythrough.test.ts`, and any others the change breaks.

Check: the ticket's "Check" section on a test instance, never on the preview. Then the full check once, `nice -n 19 env VITEST_MAX_FORKS=2 VITEST_MIN_FORKS=1 bash scripts/bridle-check.sh`.

When it is reviewed, send me the sha. I review it too, then update the preview, load the texts and put the two new tag IDs here. Nobody else touches the preview.

Not in this ticket: DISPLAY and MECHANICAL (a later ticket), and tw-stre.

### note · external:orchestrator · 2026-12-24T03:42:12.201Z · project=dalek-home
readied by external:orchestrator
