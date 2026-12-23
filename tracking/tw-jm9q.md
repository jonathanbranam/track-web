+++
id = "tw-jm9q"
title = "Finale: the TV stays on the pinball machine, and players pick what it shows"
kind = "feature"
state = "claimed"
created_at = "2026-12-23T14:59:39.233Z"
updated_at = "2026-12-23T15:07:35.839412Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:advisor/finale@vesta",
    "agent:jm9q-picker",
]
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
