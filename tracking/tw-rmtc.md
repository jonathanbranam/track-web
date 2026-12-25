+++
id = "tw-rmtc"
title = "Xmas: open together as an event on the phones and the Terminal"
kind = "feature"
state = "claimed"
created_at = "2026-12-25T13:36:10.275Z"
updated_at = "2026-12-25T13:58:54.386406Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:open-together-event",
]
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
