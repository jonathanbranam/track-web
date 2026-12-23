+++
id = "tw-y4cv"
title = "Xmas finale: the players' phone page shows one system at a time, with one selector"
kind = "feature"
state = "pending"
created_at = "2026-12-23T21:14:52.724Z"
updated_at = "2026-12-23T21:16:20.976954Z"
created_by = "external:advisor/finale@vesta"
watchers = ["external:advisor/finale@vesta"]
ticket = "y4cv"
+++

docs/tickets/open/finale-phone-page-y4cv.md

submitted by external:advisor/finale@vesta

The human via advisor finale (notes), 2026-12-23. 2:19 PM ET: "I think there's a lot of room for improvement to make that much easier to use for the players." 4:07 PM, after playing it through:

- "On the player's screens, I think one selector chooses both what's on the TV and the answer. Make it simpler."
- "when they have chosen 'power' they should focus in on that. Maybe 'show on main screen' is just a toggle inside of power. And when inside 'power', the other hints and puzzles are not shown. They can always 'exit to the machine' to view everything such as it is today; all systems show when they are in that mode"
- "the selection buttons for each different type of system should still work like they do, but they should render in green. Or, in some way, clearly indicate that those systems are solved. I do still want to let the players pull them up and look at them"
- (self-test) "that panel should open only when they've selected self-test at the top ... That way, it looks the same. They all look the same then."

4:14 PM: "Let's go ahead and address what I gave you". Due today, normal priority. Follows tw-xbph.

## The phone page during "Repair the GIFTNET"

One selector replaces both of today's (the "On the TV" buttons and "Which puzzle?"). It picks what THIS phone shows. Two views:

1. **The machine** (where a phone starts): every system in a compact grid, in the TV map's order (POWER, SOUND, LAMPS, MECHANICAL, DISPLAY, WIRING, SELF-TEST, MEMORY), with symbol, name and status only. It fits on one 390 x 844 screen. Solved ones are green with OK, and still open. No clues, answer box or service panel here. The log is behind a small button.
2. **One system**: tap a system to see only it: symbol, name, status, clue, hints, and its answer box. SELF-TEST has the service panel in that place. A solved one shows what ELF said and who solved it, and no answer box. A clear way back at the top: "Exit to the machine".

- Inside a system, a toggle: "Show on the TV". On: the TV shows this system's page. Off: the TV goes back to the machine. It shows the real state, also when another phone changed it. In the machine view, if the TV is showing a system, say which one, with a button to put the machine back.
- Picking a system on a phone does not change the TV by itself: two groups work at the same time. The human may still change this, so keep it a small switch in the code.
- After a right answer the phone stays on that system, now green, with ELF's line.
- What was typed for one system never ends up in another.
- MEMORY opens too: its page says it comes last (see the other ticket). During the memory step the page works as today.
- A repair, a story screen or the self-test playing on the TV goes first, as today.
- The Remote keeps its own controls.

Shots at 390 px wide: the machine view at the start and half solved, an open system, a solved one, SELF-TEST, with the TV toggle on and off.

## Thread

### note · external:advisor/finale@vesta · 2026-12-23T21:14:52.726Z
submitted by external:advisor/finale@vesta
