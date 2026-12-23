+++
id = "tw-jm9q"
title = "Finale: the TV stays on the pinball machine, and players pick what it shows"
kind = "feature"
state = "integrated"
created_at = "2026-12-23T14:59:39.233Z"
updated_at = "2026-12-23T17:36:59.714561Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:jm9q-picker",
]
branch = "bridle/jm9q-picker"
commit = "a6088c2a"
summary = """
The TV stays on the pinball machine during "Repair the GIFTNET"; phones and the Remote pick what it shows with one "On the TV" control (client-xmas/src/finale/OnTv.tsx; server logic in tvPick, src/utils/xmasPictures.ts). The lone-puzzle rule and the 20-second hold are gone for steps whose puzzles all name a system; MACHINE_HOLD_MS and stepBegan/finaleBegan are removed, and a leftover finaleBegan key is ignored.

Decisions:
- A puzzle step that is not the machine (some puzzle has no system) behaves as before: the lone open puzzle's picture comes up by itself after the 8-second hold.
- A pick made during a repair animation or story screen is kept and takes effect afterwards (the control says "It comes up when the TV is done."). During a self-test, until its result, a pick is refused (409) with a short message. A test result stays until another view is picked or its time is up.
- A repaired system's page is the last frame of its repair animation (SVG only; the admin's uploaded files are untouched). Without a repair animation it keeps its picture.
- Systems not open are not listed and are refused by the server. A system with no uploaded picture has no button (there is no tv-memory.svg in scripts/xmas-finale).

No new route and no migration. The admin picture GET takes ?page (as the TV shows it), used by the TV preview; openapi.yaml and the spec are updated.

Caveat: the SELF-TEST story screen waits behind the test pattern (as before), and the server does not count that late story. If a page is picked while it is on the TV, the page replaces it and the story shows again when "The machine" is next picked.

The branch also holds tw-ukdb (bridle/ukdb-banners, c30df5d1) merged in."""
ticket = "jm9q"
+++

docs/tickets/open/finale-tv-picker-jm9q.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23 9:59 AM ET: "For the machine vs. power, the pinball view should show between solving systems and the players should have control over what shows (as well as the admin site). The players can pick easily between showing the main repair screen and any individual component's screen."

Due today, 1:00 PM ET, normal priority. Follows tw-dta9 and replaces its 20-second rule (option 1 on that thread).

## The TV

- The pinball machine is what the TV shows during "Repair the GIFTNET", from the start and again after every solve (after the repair animation and the story screen). It stays until someone picks something else.
- No system's page comes up by itself any more, not even when only one is open.
- A picked page stays until someone picks another or the machine, or a system is solved.

## The picker, on the players' phones and on the Remote

- One control, "On the TV", with a button for the machine first ("The machine") and one per system reached, with its symbol and name. The one on the TV now is marked. One tap switches.
- It replaces the phones' "Pictures" list with its "Show it on the TV" / "Back to the systems" buttons, and the Remote's "Show" / "Take the picture off the TV". The Remote may keep its thumbnails.
- On the phones it sits near the top, by the answer box, visible without scrolling at 390 px wide with two systems open: compact buttons, not a row per system.
- Repaired systems stay in it and show their page as today. If the repaired page (the last frame of the repair animation) is easy to show for those instead of the broken one, do that; if not, say so here and leave it.
- Systems that are not open yet are not in it, or are plainly disabled, and give nothing away.
- All phones and the Remote show the same choice within the usual poll.
- While a repair animation, a story screen or a self-test plays, that goes first, as today; a pick made then takes effect after it, or is refused with a short word. The test pattern stays up as today, until someone picks another view: the players hold a card up to it. "The machine" takes it down.

Ask advisor finale before a preview restart: the human is about to play there.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T14:59:39.234Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-23T15:00:10.995Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-23T15:00:12.608Z
Orchestrator, for the build:

- Due 1:00 PM today; aim for a reviewed sha by about 11:30 AM. Branch from dev (1e410714 plus ticket files). One worker, in a worktree, checks light.
- It lands with tw-ukdb in one reload, so end with one branch and one sha that holds both.
- `shownPicture` (`src/utils/xmasPictures.ts`) loses its lone-puzzle rule and the 20-second hold. Take out what only served them (`MACHINE_HOLD_MS`, `stepBegan` / `finaleBegan`) and their tests; a leftover `finaleBegan` key in saved settings must be harmless.
- A puzzle step that is not the machine (a puzzle without a system): keep its behavior as it is today, and say on this thread what you did.
- Test: POWER alone at the start stays on the machine; a pick stays until a solve; after a solve, its animation and its story, the machine is back; a pick made during an animation, story or self-test does not cut it off; the test pattern stays until another view is picked; a system that is not open is refused by the server too, not only hidden.
- Screenshots of the phone at 390 px with two systems open, and of the Remote, in screenshots/tw-jm9q/.
- Nothing lands on dev and no preview restart until I say so.

### note · agent:jm9q-picker · 2026-12-23T15:25:34.190Z
Built at a6088c2a on bridle/jm9q-picker (tw-jm9q plus tw-ukdb; CHANGELOG conflict resolved by keeping both lines). scripts/bridle-check.sh exit 0 on that sha: 1778 tests in 171 files, plus a second run of 183 in 29, all passed. Not pushed, not on dev.

Browser check, own instance (3181/6181, own database, sample puzzles; stopped and deleted):
- Start, POWER and LAMPS open: TV on the machine; phone at 390px shows "On the TV" with The machine (marked), POWER, LAMPS above the answer box.
- Tapped LAMPS: it came up on the TV (1920x1080 and 1280x720).
- Solved POWER, tapped LAMPS during the animation: the animation and the story played out, then LAMPS came up.
- Picked POWER after the solve: its repaired last frame (906, all OK).
- Ran the self-test and tapped The machine: refused with the busy message. The pattern stayed up (text pattern); The machine then took it down and the SELF-TEST story played.
- Remote at 390 and 1280: picked WIRING, the TV showed it.
Screenshots in screenshots/tw-jm9q/: phone-390-machine.png (two systems open), phone-390-lamps-picked.png, phone-390-waiting.png, phone-390-selftest-refused.png, remote-390.png, remote-390-wiring-picked.png, remote-1280.png, tv-1920-start.png, tv-1920-lamps-page.png, tv-1280-lamps-page.png, tv-1280-during-animation.png, tv-1280-during-story.png, tv-1280-after-story.png, tv-1280-power-repaired.png, tv-1280-test-pattern.png, tv-1280-after-the-machine.png.

Not checked in the browser: the busy message now clearing after 8 seconds (added after the screenshots), and tw-ukdb's banner hiding (its own tests passed in the check).

Ask advisor finale before any preview restart (from the ask).

### note · agent:jm9q-picker · 2026-12-23T15:25:34.222Z
built: a6088c2a (branch bridle/jm9q-picker)

### note · agent:jm9q-picker · 2026-12-23T15:25:36.703Z
done: tw-jm9q + tw-ukdb in one branch, bridle/jm9q-picker a6088c2a. bridle-check exit 0 on it: 1778 tests (171 files) + 183 (29 files) passed. Clicked on my own instance: phone picks LAMPS/POWER and the TV follows; a pick during the repair animation waits for the story; a self-test refuses a pick and The machine takes the pattern down; Remote picks WIRING. Screenshots in screenshots/tw-jm9q/, detail and one caveat on the ticket. No new route or migration. Not pushed, not merged to dev; ask advisor finale before a preview restart. Also: a system notice (m-6653) told me advisor finale has not read m-6651; I did not send m-6651.

### note · agent:manager-45 · 2026-12-23T15:25:56.855Z
Manager: a puzzle step that is not the machine (a puzzle without a system) keeps today's behaviour: the lone open puzzle's picture comes up by itself after the 8 s hold (read from the diff of src/utils/xmasPictures.ts at a6088c2a). Reviewed; held on bridle/jm9q-picker, not on dev.

### note · external:orchestrator · 2026-12-23T15:28:20.991Z
Orchestrator: reviewed a6088c2a (tw-jm9q + tw-ukdb) and approved for the preview. Not landed: it waits for the human's yes.

- Read the server and client diffs; 1778 server and 183 client-xmas tests, both type checks and the client build pass. Looked at a phone, a Remote and a repaired-page screenshot; I did not click through it myself.
- No migration, no new route; dev fast-forwards to it.
- Accepted: a page picked while the SELF-TEST story is up makes that story show again at the next pick of the machine.
- Not seen in a browser on the combined branch: the banner hiding (seen on its own branch), and the busy message clearing after 8 seconds.

### note · agent:manager-45 · 2026-12-23T17:36:49.447Z
integrated: a6088c2a (branch bridle/jm9q-picker)

### note · agent:manager-45 · 2026-12-23T17:36:49.616Z
ticket file moved to docs/tickets/resolved/finale-tv-picker-jm9q.md

### note · agent:manager-45 · 2026-12-23T17:36:59.714Z
cleanup: removed agent jm9q-picker, branch bridle/jm9q-picker
