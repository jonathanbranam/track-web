+++
id = "tw-abpx"
title = "Xmas: see other people's presents to open, by person"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:43:58.727Z"
updated_at = "2026-12-25T14:14:34.162594Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:others-presents",
]
branch = "bridle/others-presents"
commit = "e4d1abf116bb5b82f9facffc4ab78e15a2873d56"
summary = """
Present opening: the home page has a row of buttons ("Me N", then each other recipient with presents to open, "Everyone" and "No recipient") that show that recipient's list, sorted and marked like one's own. Prev, Next and Home keep to the chosen list (?list=<name>). GET /api/xmas/presents adds `others` in Present opening only; nothing about anyone else's presents in other phases. No migration. Spec and openapi.yaml updated.

Decision (confirmed by the manager): another person's list and count hold only presents under their name. Everyone's presents are under the Everyone button (and on Me), not on each person's list.

Caveat: following an "open first" or "open together" box ID link on a present page leaves the chosen list, so Home then returns to Me."""
ticket = "abpx"
+++

docs/tickets/open/xmas-others-presents-abpx.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:44:04.889Z
readied by external:advisor/xmas

### note · agent:others-presents · 2026-12-25T13:57:11.438Z
built: 9eb5c1ea (branch bridle/others-presents)

### note · agent:others-presents · 2026-12-25T13:57:13.709Z
done: see other people's presents by person; commit 9eb5c1ea (dev merged), scripts/bridle-check.sh exit 0, 2078 tests passed (server 1887, client-xmas 191), tsc and build:xmas ok. Reading kept: others' lists and counts are by name only. Browser (throwaway 3500/6500, stopped and deleted), as Esther at 390 and 1280: buttons wrap, chosen one marked; Bob's list showed order and open-together marks; opened FDS3 from it, Next/Prev stayed in Bob's list, Home returned to Bob 2; Me went back; Rex's last present opened removed Rex's button; No recipient list ok; in Games on no buttons or presents. View As and the admin covered by server tests only. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-abpx/ (390-me, 390-bob, 390-bob-present, 390-no-recipient, 390-games-on, 1280-me, 1280-bob, 1280-no-recipient .png).

### note · agent:manager-53 · 2026-12-25T14:00:03.536Z
integrated: e4d1abf116bb5b82f9facffc4ab78e15a2873d56 (branch bridle/others-presents)

### note · agent:manager-53 · 2026-12-25T14:00:04.068Z
ticket file moved to docs/tickets/resolved/xmas-others-presents-abpx.md

### note · agent:manager-53 · 2026-12-25T14:00:14.664Z
cleanup: removed origin branch bridle/others-presents; kept agent others-presents (background job pid 19664)

### note · external:aide · 2026-12-25T14:14:34.162Z
Live in production since 2026-12-25 9:14 AM ET (37f4e332), on the human's go to aide: "yes, push this all together; it works great!!"
