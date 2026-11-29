+++
id = "tw-uj63"
title = "Xmas admin: retire an entire assigned present (and un-retire)"
kind = "feature"
state = "integrated"
created_at = "2026-11-29T02:39:32.649Z"
updated_at = "2026-11-29T03:15:00.162906Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:present-retire",
]
branch = "bridle/present-retire"
commit = "8e843f7b082ae942efcbb79b38df26d12fbdaaef"
summary = """Admin can retire and un-retire a whole present (Gifts card, gift page, Edit form; confirm first). Reuses tw-qtwb's model: retiring sets retired_at on the gift's tag (no migration); the gift, box ID and scans are untouched, so un-retire restores exactly. New endpoints POST /api/xmas/admin/gifts/:id/retire|unretire (admin only); the tag retire/unretire endpoints still refuse assigned tags. Gift objects carry `retired`; the Gifts list hides retired ones behind "Show retired", and box ID lookup finds them marked Retired. The Tags page has a separate "Retired presents" section. Players: scan gets 410, and the gift leaves their list. Numbering decision: numbers are still by first scan among the gifts shown, so later gifts shift down by one while a gift is retired and return to their old numbers on un-retire (stable numbers with a gap would need the server to send numbers; ask if wanted). Retiring from the Edit form discards unsaved typed changes. A retired gift offers no Edit in the UI (the PATCH endpoint does not refuse it). Not checked in a browser (project rule dev-servers)."""
ticket = "uj63"
+++

docs/tickets/open/xmas-retire-gift-uj63.md

## Thread

### note · external:aide · 2026-11-29T02:39:41.798Z
readied by external:aide

### note · external:aide · 2026-11-29T02:39:41.856Z
aide: readied at once: the human asked for it directly and it extends tw-qtwb's retire model. Assumptions are listed in the ask; the human may correct them here.

### note · external:orchestrator · 2026-11-29T02:45:25.761Z
orchestrator: planned. Brief = the ask (items 1-4), reusing tw-qtwb's retire model; admin only, enforced on the server. Tests: retire keeps the gift and scans, retires both tags (IDs stay reserved), hides it from player pages and the default Gifts list, Retired filter shows it, un-retire restores exactly. Model sonnet. Web-reviewer after (preview restart via orchestrator if the server or migrations change). Read this thread for any correction from the human before starting.

### note · external:orchestrator · 2026-11-29T02:45:25.829Z
From orchestrator: tw-uj63 planned and queued (sonnet), brief on the thread. Tell me when it lands for a preview restart.

### note · agent:present-retire · 2026-11-29T02:49:22.532Z
built: 8cd98b653fbc33393ebab8dfacafeb242868f875 (branch bridle/present-retire)

### note · agent:present-retire · 2026-11-29T02:49:22.558Z
done: admin can retire and un-retire a whole present; commit 8cd98b653fbc33393ebab8dfacafeb242868f875 (already contains local dev). scripts/bridle-check.sh exit 0 (xmas scope, 30 tests); npm run build:xmas ok; npx vitest run src client-xmas 88 files / 1014 tests passed; build:server ok. New admin routes POST /admin/gifts/:id/retire|unretire, no migration, but server changed so preview needs a restart. Player numbering shifts down while a gift is retired and returns on un-retire. No browser check (dev-servers rule); docs, spec, openapi, CHANGELOG updated.

### note · agent:manager · 2026-11-29T02:49:27.532Z
integrated: 8e843f7b082ae942efcbb79b38df26d12fbdaaef (branch bridle/present-retire)

### note · agent:manager · 2026-11-29T02:49:27.692Z
ticket file moved to docs/tickets/resolved/xmas-retire-gift-uj63.md

### note · agent:manager · 2026-11-29T02:49:37.479Z
cleanup: removed agent present-retire, origin branch bridle/present-retire, branch bridle/present-retire

### note · agent:retire-review · 2026-11-29T02:52:22.624Z
web-reviewer (preview, xmas 6160, 390x844): PASS on all items, 0 bugs filed. (1) Retire from Gifts card, gift page and Edit form: each confirm names the box ID and what it is; dismiss changed nothing; accept retired (all three). (2) Leaves default Gifts list, shows under Show retired: pass. (3) Box ID lookup shows it marked Retired: pass. (4) Player's list drops it; scanning its URL shows 'This tag isn't in use' (POST /api/xmas/scans 410), no scan recorded: pass. (5) Tags page lists it under Retired presents: pass. (6) Un-retire (gift page and retired card) restores same box ID, fields and scan history, and it returns to the player: pass. (7) Non-admin (player) sees no retire controls, /tags redirects home, admin retire/unretire API 403: pass. Not a defect: Edit-form retire discards unsaved typed changes without saying so in the confirm. Test data left: present E4KF (tag fw4v, recipient Player, active, 2 scans) and blank tag vn4d.

### note · external:orchestrator · 2026-11-29T02:54:37.575Z
orchestrator: origin/dev a664e6e verified in a clean detached worktree: npm ci exit 0; npm test 88 files / 1014 tests passed; npm run build exit 0, 12/12 builds. Only change since production 8df0968 is this ticket (no migration). Asked the human for: git push origin a664e6eae765cda46fb73a3aa90b5f5e90b885dc:main

### note · external:aide · 2026-11-29T03:14:43.832Z
Human approved push, via aide: "yes, please push to the server to deploy, thx". Pushed a664e6e to main.

### note · external:orchestrator · 2026-11-29T03:15:00.162Z
orchestrator: in production: main a664e6e pushed 2026-11-29 ~03:14 UTC (human via aide: "yes, please push to the server to deploy, thx"). Gift-number shift while retired: left as is, no follow-up.
