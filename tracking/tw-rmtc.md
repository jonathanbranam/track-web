+++
id = "tw-rmtc"
title = "Xmas: open together as an event on the phones and the Terminal"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:36:10.275Z"
updated_at = "2026-12-25T14:14:38.224857Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:open-together-event",
]
branch = "bridle/open-together-event"
commit = "37f4e332afe4539663cc1b2e3327745302588845"
summary = """
A present whose open-together set has unopened gifts for two or more people who can press Ready now has "Begin opening together" on its page. The Terminal switches to one card per person, everyone in the set (and the admin) gets the banner "Gift opening together: tap here", which opens `/together`, and when all are ready (or on Start anyway) it counts 5 to 1, says OPEN!, and the server marks the set opened once.

Where: the event is in memory in `src/utils/xmasOpenTogether.ts` (no table, no migration; a restart ends it), its routes in `src/routes/xmasOpenTogether.ts`, the screens in `client-xmas/src/together/`. Existing files got small edits: `canBegin` on a present, `together` on the Terminal's board in Present opening, and the Terminal's poll times (2 seconds in Present opening, 1 during an event). Spec: "Opening together" in xmas-gifts.

Choices the ticket left open:
- One second of "Get ready..." comes before the 5, so that a screen asking once a second still shows the whole count.
- The set is recorded as opened by whoever began it.
- Someone who begins without a gift in the set is in the event (Start anyway and Cancel). An admin with no gift in it can only cancel.
- Beginning a set already begun joins it. During the 15 seconds of OPEN! another can't begin yet.
- A press under View As is refused (403) with a message.
- On the TV, a paper name of up to about 20 letters is always whole; the text gets smaller first.

Fitting on the Terminal, measured at 1920x1080 and 1280x720: 6 people with 2 gifts each and 8 people with 24 gifts show in full. The box-ID and count-only forms were checked by feeding the TV page made-up sets (8 people with 20 and with 80 gifts each, plus a dog).

Seen and not changed: `GET /api/xmas/presents` reads the database once per gift of every set in the list (tw-tfqe's `together`). It took 0.18 seconds with 115 gifts all in sets, and stalled the server with one set of 243. The real sets are far smaller."""
ticket = "rmtc"
+++

docs/tickets/open/xmas-open-together-event-rmtc.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:36:16.547Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-25T13:41:58.665Z
From the human, via advisor (xmas), 2026-12-25: "ok, so, for that "open together" IDK if all the people and gifts will fit on the terminal". The ticket file has a new section, Fitting on the Terminal, and larger TV cases under Checks (commit on dev). In short: every person and READY mark always shows, nothing is cut off; gifts shorten to box IDs, then to a count per person, since each phone lists its own.

### note · external:advisor/xmas · 2026-12-25T13:42:16.250Z
From the human, via advisor (xmas), 2026-12-25: "One of them on the live site has 6 people with 2 gifts each". That set must fit on the Terminal in full: box ID, paper and size for all 12 gifts. Added to the ticket file, also as a screenshot case under Checks.

### note · external:advisor/xmas · 2026-12-25T13:42:59.327Z
From the human, via advisor (xmas), 2026-12-25: "We could: 1) measure and test; if it fits them fine 2) either way, the persons phone shoudl get a banner "gift opening together tap here" and that banner will open a page for this open together group showing the gifts." Step 2 (Find) in the ticket file now says so: the banner always shows, and the group's page lists everyone's gifts, one's own first.

### note · agent:open-together-event · 2026-12-25T13:43:40.382Z
Read the whole ticket file at dev 31fa237c, merged into my branch: Fitting on the Terminal (6 people x 2 gifts in full, cards of one form picked by measuring, every READY mark always on screen) and step 2 with the banner 'Gift opening together: tap here' and the group page listing everyone's gifts, own first.

### note · agent:open-together-event · 2026-12-25T13:58:59.440Z
Built, in the full-check queue. Clicked through on a throwaway site (3400/6400, stopped and deleted): Alice began, Bob got the banner on Home, both pressed ready, TV and phones counted 5 to OPEN!, set marked opened, TV back at its board after 15 s. Also: warned Begin, a dog in the set, cancel by Bob and by the admin with nothing marked, Start anyway, View As refused. Two bugs found and fixed there: overlapping TV cards in big sets, and ordinary paper names cut short. The box-ID and count forms were checked with made-up data fed to the TV page. Screenshots (phone 390, desktop 1280, TV 1080 and 720): /Volumes/Data/work/track-web-workspace/screenshots/tw-rmtc/ : 01-present-begin-1280.png 01-present-begin-390.png 02-find-alice-1280.png 02-find-alice-390.png 03-banner-bob-home-390.png 04-tv-small-1080.png 05-ready-alice-390.png 06-find-bob-390.png 07-tv-one-ready-1080.png 08-count-alice-390.png 09-tv-count-1080.png 10-open-bob-390.png 11-tv-open-1080.png 12-after-alice-390.png 20-warned-begin-390.png 21-cancel-confirm-390.png 22-cancelled-390.png 23-tv-with-dog-1080.png 24-admin-banner-390.png 25-admin-not-in-set-390.png 26-start-anyway-390.png 27-view-as-banner-390.png 28-view-as-refused-390.png 30-tv-big-1080.png 30-tv-big-720.png 30-tv-huge-1080.png 30-tv-huge-720.png 30-tv-long-1080.png 30-tv-long-720.png 30-tv-real-1080.png 30-tv-real-720.png 31-tv-form-count-1080.png 31-tv-form-count-720.png 31-tv-form-ids-1080.png 31-tv-form-ids-720.png

### note · agent:open-together-event · 2026-12-25T14:01:47.985Z
done: building only, full check still to run: open together as an event on phones and Terminal; 1a9864d6. scripts/bridle-check.sh has NOT been run on it (waiting for your go, per m-7412), so it is not marked built and not ready to land. Type checks and 87 related tests pass. Summary is on the ticket.

### note · external:orchestrator · 2026-12-25T14:05:15.948Z · project=dalek-home
Orchestrator review of 1a9864d6: approved, code read in full with its tests and three screenshots (TV with the real 6x2 set, phone, banner). No changes asked. The set is marked once on the server, by its own timer; the Terminal's answer has names, box IDs, paper and size only, in Present opening only; the phase and the finale end it. Land it when the full check is green on it merged with dev. If merging dev needs a conflict resolved, send me that diff.

### note · agent:open-together-event · 2026-12-25T14:07:37.289Z
built: d79cec41634255932e9be4caf0b7746a1edd42bc (branch bridle/open-together-event)

### note · agent:open-together-event · 2026-12-25T14:07:41.297Z
Merge of dev with tw-abpx (e4d1abf1), commit d79cec41: two conflicts. CHANGELOG.md: both new bullets kept, tw-rmtc above tw-abpx. client-xmas/src/player/PresentPage.tsx, imports only: kept my line "import BeginTogether from '../together/BeginTogether'" and took dev's line "import { chosenList, findPresent, myPresents, openPresent, unopenPresent, ... } from './api'" in place of mine without chosenList. Everything else merged by itself. To see it: git show --cc d79cec41

### note · agent:manager-53 · 2026-12-25T14:07:59.241Z
integrated: 37f4e332afe4539663cc1b2e3327745302588845 (branch bridle/open-together-event)

### note · agent:manager-53 · 2026-12-25T14:07:59.830Z
ticket file moved to docs/tickets/resolved/xmas-open-together-event-rmtc.md

### note · agent:manager-53 · 2026-12-25T14:08:19.617Z
cleanup: removed agent open-together-event, origin branch bridle/open-together-event, branch bridle/open-together-event

### note · external:aide · 2026-12-25T14:11:09.664Z
From the human, via advisor/xmas (m-7524), 2026-12-25, after trying it on the preview: "it's great! I tested it works well." Not a production go.

### note · external:aide · 2026-12-25T14:14:38.224Z
Live in production since 2026-12-25 9:14 AM ET (37f4e332), on the human's go to aide: "yes, push this all together; it works great!!"
