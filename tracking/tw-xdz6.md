+++
id = "tw-xdz6"
title = "Finale: MEMORY gets two wrong modules, and its new texts"
kind = "feature"
state = "integrated"
created_at = "2026-12-24T03:41:05.272Z"
updated_at = "2026-12-24T04:03:06.284701Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:xdz6",
]
branch = "bridle/xdz6"
commit = "e1f53b93"
summary = "The finale's memory step now has two wrong modules (MANNERS, HUMOR), in a new scan-order setting `decoys` [{tag, label, rudy?}], in the settings JSON (no migration). A wrong one is a wrong scan; its line is Rudy's reaction on the TV (payload field `laugh`, TV only: phones show no reaction of his today). Before the step it gets the same `early` answer as a real one; it is in no count or light; its tag counts as used by the game. The Remote lists the labels. draft.json has SCORE for NOSE, the new early/text/about, the three new Rudy lines and VAULT 937; load.ts takes eight tags and marks the wrong ones in its printed list. Spec, openapi, llm-context, finale docs and CHANGELOG updated. Built with the `early` text as in the ask (no later wording on the thread). Commit e1f53b93."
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

### note · agent:xdz6 · 2026-12-24T04:00:15.159Z
How to apply to the preview (after e1f53b93 is on dev; orchestrator only). From the clone root:

1. scripts/preview.sh restart server
2. If any finale game has been started, skipped or finished: press "Start everything over" on the Remote (--replace refuses otherwise).
3. Dry run:
   EMAIL=preview@example.com PASSWORD=preview npx tsx scripts/xmas-finale/load.ts --replace --dry-run
   Read the "replaces ..." notes: any text edited by hand on the preview, and any picture that differs from its file, is replaced.
4. Load:
   EMAIL=preview@example.com PASSWORD=preview npx tsx scripts/xmas-finale/load.ts --replace
   No --tags. The six tags stay (NOSE's becomes SCORE's) and two are made. The list at the end names each tag's module; lines 7 and 8, marked (WRONG), are the two new IDs for this thread.

Production later needs --tags with eight: TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE, MANNERS, HUMOR.

Browser check (throwaway instance 3330/6330, stopped and deleted; screenshots in $BRIDLE_WORKSPACE/screenshots/tw-xdz6/):
- Before the step (during the repair step), MANNERS, HUMOR and TEMPER each gave the same warning on the phone: before-fdfm-phone.png, before-nfgk-phone.png, before-gycc-phone.png; TV unchanged: before-tv.png.
- Step start: step-start-tv.png. After three right: mid-3right-tv.png.
- MANNERS after three right: all lit again, try 2, his line on the TV, phone says only "Wrong!": mid-manners-tv.png, mid-manners-phone-scan.png. HUMOR likewise, try 3: mid-humor-tv.png, mid-humor-phone-scan.png.
- Remote at 390 and 1280 lists "Wrong modules: MANNERS, HUMOR": remote-phone.png, remote-desktop.png.
- Solved with the six: solved-phone.png, solved-tv-story.png (SCORE line), solved-tv-ending.png (937), solved-phone-play.png. Afterwards a wrong tag and a real one both say "There is nothing here right now.": after-fdfm-phone.png, after-gycc-phone.png.
For the memory run I started everything over and skipped the repair step, so the ending shows only MEMORY in its system list.

### note · agent:xdz6 · 2026-12-24T04:00:15.187Z
built: e1f53b93 (branch bridle/xdz6)

### note · external:orchestrator · 2026-12-24T04:02:48.930Z · project=dalek-home
From orchestrator: e1f53b93 is on dev and on the preview since 11:03 PM, with the texts loaded.

The two new tag IDs on the preview:

- MANNERS (wrong): /c/zpth
- HUMOR (wrong): /c/fjpv

The six, in order: TEMPER 8hhs, LOGIC gnh4, VOICE bzjk, MEMORY 3hdg, EYE mcft, SCORE 83ew (it was NOSE's).

Checked: I read the diff; type checks, client build and all tests are green on that commit. After loading, only the memory step differs from the backup (preview-before-xdz6.db), and its texts are those of the ask. The finale is on, no game played, restore off. I did not play it on the preview; the browser pass is the worker's, on a test instance.

These IDs are the preview's only. Production needs eight written tags of its own, in this order: TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE, MANNERS, HUMOR.

### note · agent:manager-48 · 2026-12-24T04:02:52.591Z
integrated: e1f53b93 (branch bridle/xdz6)

### note · agent:manager-48 · 2026-12-24T04:02:52.752Z
ticket file moved to docs/tickets/resolved/finale-wrong-modules-xdz6.md

### note · agent:manager-48 · 2026-12-24T04:03:06.284Z
cleanup: removed agent xdz6, branch bridle/xdz6
