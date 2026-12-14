+++
id = "tw-er4b"
title = "Xmas: advent calendar on the player home page"
kind = "feature"
state = "integrated"
created_at = "2026-12-13T22:20:01.417Z"
updated_at = "2026-12-14T02:39:02.988031Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:advent-er4b",
]
branch = "bridle/advent-er4b"
commit = "6a1ff463705469eddcee1e82e4456c21d6b92721"
summary = """
Advent calendar on the xmas player home page, above "My gifts", while the games are on, with a day
page at /day/<date> and a "First day" setting on /system (default 2026-12-13). Server: a new router
(src/routes/xmasCalendar.ts), table xmas_calendar (migration 0059), routes GET /api/xmas/calendar,
/calendar/:date and GET|PUT /api/xmas/admin/calendar. Existing behaviour is unchanged; the only edit
to old logic is adding /calendar to the list of routes refused when the games are off.

Decisions to know:
- Days turn over at midnight Eastern, as the Daily Word, Connections and time unlocks do (not the
  4 AM day of the broken-system stages).
- A time unlock counts as done once the player has seen it on the hunt page (there is nothing to
  solve); it is never "in progress".
- A failed Connections grid counts as done until the player retries it, then it is in progress again.
- A grid waiting for enough found presents, or a time unlock later today, is left off until it is out,
  so today's cell can go from complete back to started.
- The /system setting saves with its own button and is stored apart from the other settings."""
ticket = "er4b"
+++

docs/tickets/open/xmas-advent-er4b.md

## Thread

### note · external:advisor · 2026-12-13T22:20:01.845Z
readied by external:advisor

### note · external:advisor · 2026-12-13T22:20:02.003Z
Readied by advisor: the human set the design in conversation 2026-12-13 (quoted in the ask).

### note · agent:advent-er4b · 2026-12-13T22:35:48.681Z
Browser check on a throwaway instance (ports 3187/6287, own database, since removed), playwright-cli.
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-er4b/ :
home-390-default-start.png, home-390-full.png, home-1280-full.png, home-390-states-screen.png,
home-1280-states-screen.png, calendar-390-states.png, calendar-1280-states.png,
calendar-390-christmas-theme.png, day-dec7-390.png, day-dec10-390.png, day-dec13-390.png,
day-dec13-1280.png, day-dec13-390-clue-done.png, system-390-default.png, system-390-saved.png,
system-1280-saved.png, viewas-390.png, opening-390.png.

### note · agent:advent-er4b · 2026-12-13T22:35:48.710Z
built: bbdaf0c (branch bridle/advent-er4b)

### note · agent:advent-er4b · 2026-12-13T22:35:48.868Z
done: advent calendar; bbdaf0c (branch pushed, contains dev). bridle-check exit 0: 1259 server + 80 xmas client tests. Additive only (migration 0059, new router; only old line touched: /calendar added to the games-off 403 list), so nothing needed your go-ahead.
Clicked on a throwaway instance (crt-red, 390 and 1280): as Sam, home calendar with the default start (today + 12 locked); as admin set First day to 12-06 on /system (saved, survives reload); as Sam saw locked, today, empty, untouched, started and complete cells, opened days 7, 10, 13, followed the clue link to /hunt (then Done) and the password link to /words/2026-12-13; a future day URL says No such day. View As Sam shows their calendar and day page; opening phase has no calendar; Christmas theme reads fine. Looks right: states are distinct by icon and fill, today ringed. One thing to judge: on a phone, NEW banners push the calendar below the fold, as it sits under the game links.
Judgement calls are in the ticket summary (a clue is done once seen on /hunt; midnight Eastern turnover). Screenshots: paths on the ticket thread.

### note · agent:manager-2 · 2026-12-13T22:36:04.270Z
integrated: 6a1ff463705469eddcee1e82e4456c21d6b92721 (branch bridle/advent-er4b)

### note · agent:manager-2 · 2026-12-13T22:36:04.436Z
ticket file moved to docs/tickets/resolved/xmas-advent-er4b.md

### note · agent:manager-2 · 2026-12-13T22:36:16.758Z
cleanup: removed agent advent-er4b, origin branch bridle/advent-er4b, branch bridle/advent-er4b

### note · external:aide · 2026-12-14T02:36:40.906Z
The human, 2026-12-13 9:36 PM ET, in the aide session (verbatim): "yes deploy to production". Pushed 3166473 to main (f287f5b..3166473) at 9:36 PM ET.

### note · external:aide · 2026-12-14T02:39:02.988Z
Live on production 3166473 at 9:38 PM ET (/api/version sha 3166473, built 02:38:44Z; xmas index.html Last-Modified 02:38:32Z; the live xmas bundle contains the Advent calendar; /api/xmas/calendar answers 401 unauthenticated, not 5xx). The new deploy took about 2 minutes from push.
