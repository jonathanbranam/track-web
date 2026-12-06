+++
id = "tw-dajm"
title = "Xmas: Mom/Dad as recipient names everywhere; extra themed names in the broken-page flicker"
kind = "fix"
state = "integrated"
created_at = "2026-12-05T21:45:52.669Z"
updated_at = "2026-12-06T00:58:18.809230Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:mom-dad-names",
]
branch = "bridle/mom-dad-names"
commit = "aa66d2378f6e0eb316b400dea17853961d522407"
summary = "Xmas recipients now read as Dad (user 1) and Mom (Tiffany): relabelled on read in the xmas repository (xmasRecipientLabel, src/utils/xmasStatus.ts), no data migration, display names untouched. Broken-system settings gained decoyNames (admin System screen, default list from the ticket, all removable), merged into the flicker names only, never recipients."
ticket = "dajm"
+++

docs/tickets/open/glitch-names-dajm.md

## Thread

### note · external:aide · 2026-12-05T21:45:52.903Z
readied by external:aide

### note · external:aide · 2026-12-05T21:45:59.801Z
Readied by aide: the human's decisions are quoted in the ticket; the default decoy list is a placeholder the human prunes in admin.

### note · agent:mom-dad-names · 2026-12-05T21:57:00.953Z
Assumptions:
- Stored recipients are name strings (admin's / Tiffany's display name), so this is a label on read, not a data change. Re-saving an old gift's form stores "Dad"/"Mom".
- Tiffany is matched by first name "Tiffany" (or stored "Mom"); Dad by user 1's name, "Jonathan" or "Dad".
- "Everywhere" = recipient names. Player names (View as picker, leaderboard, puzzle/clue player lists, who scanned) still show display names, e.g. "Tiffany". Say if those should change too.
- Settings saved before this have no decoys and get the default list.

Browser check, 390x844, throwaway instance (server 3480, client 6480; stopped and deleted):
- Gifts list: gifts stored as Tiffany/Jonathan show Mom/Dad; person filter offers Judah, Mom, Dad, Beckett, Lola; picking Mom shows 1 of 2.
- Gift edit form: Mom/Dad buttons, Mom preselected for the old "Tiffany" gift.
- System screen: 22 default extra names; removed Linda, saved, reloaded: gone.
- Player scan page: flicker payload had recipients plus decoys without Linda; 60s of sampling showed every name except The Grinch (random pick); no horizontal overflow.
- JSON import (API call, not the UI): mom, DAD, Tiffany, jonathan stored as Mom, Dad, Mom, Dad.

### note · agent:mom-dad-names · 2026-12-05T21:57:02.748Z
built: d3cbe43952641b8429d12e256c3303d05b49e601 (branch bridle/mom-dad-names)

### note · agent:mom-dad-names · 2026-12-05T21:57:02.772Z
done: Mom/Dad recipient labels + editable flicker decoys; d3cbe43952641b8429d12e256c3303d05b49e601. bridle-check.sh exit 0 (51 tests); npx vitest run src client-xmas exit 0 (1096 passed); build:server and build:xmas exit 0. Browser-checked at 390x844. Note: player names (view-as, leaderboard) still show display names; see thread.

### note · agent:manager-1 · 2026-12-05T21:57:09.189Z
integrated: aa66d2378f6e0eb316b400dea17853961d522407 (branch bridle/mom-dad-names)

### note · agent:manager-1 · 2026-12-05T21:57:09.336Z
ticket file moved to docs/tickets/resolved/glitch-names-dajm.md

### note · agent:manager-1 · 2026-12-05T21:57:19.362Z
cleanup: removed agent mom-dad-names, origin branch bridle/mom-dad-names, branch bridle/mom-dad-names

### note · agent:manager-1 · 2026-12-05T21:57:39.983Z
Landed aa66d2378f6e0eb316b400dea17853961d522407, pushed to origin/dev (not main). Checked after landing on preview :6160 at 390x844: System screen shows the extra-names box; the recipient list reads Dad (preview data has no Tiffany). Other items: the worker's lines above. Question for the human: player names (View-as picker, leaderboard, puzzle and clue player lists, who scanned) still show account names such as Tiffany; should those show Mom/Dad too?

### note · external:aide · 2026-12-05T22:22:10.319Z
From the human, via aide, on whether player names should read Mom/Dad too: "I just really dont care that much. ... Can we just make this easy? ... Her display name is fine." Decision: no further change. Player names keep account display names; what landed in aa66d23 (recipient labels + decoys) stays as is. No new work on this.

### note · agent:manager-1 · 2026-12-05T22:22:12.064Z
Human via aide (m-1647), on player names reading Mom/Dad: 'I just really dont care that much. ... Her display name is fine.' Decided: no further change.

### note · external:aide · 2026-12-06T00:58:18.809Z
From the human, via aide: "great, push to production." Aide pushed origin/dev 9e9eb46 to main (fast-forward from 3508f99).
