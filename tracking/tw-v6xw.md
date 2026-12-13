+++
id = "tw-v6xw"
title = "Xmas opening 1: gift size, open-after, opened at/by (admin)"
kind = "feature"
state = "integrated"
created_at = "2026-12-13T11:57:05.318Z"
updated_at = "2026-12-13T12:22:39.402858Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "external:aide",
    "agent:opening-data",
]
branch = "bridle/opening-data"
commit = "60258039290857f0d449d40b8f28c86adab54c15"
summary = """
Built slice 1, admin only. Migration 0056 adds xmas_gifts.size (S/M/L), open_after, opened_at and opened_by, all nullable; existing rows are unchanged (tested on an in-memory database only). The admin gift API carries size, openAfter, openedAt, openedBy and openedByName; DELETE /api/xmas/admin/gifts/:id/opened is Undo. The gift page has autosaving Size and Open after drop-downs and an Opened row with Undo; the gift form has both fields. The picker shows box ID and paper. Self, loops and unknown gifts are 422 with nothing changed.

Decisions: deleting a gift (or its tag) moves the gifts after it to the one before it, so the order holds; retiring keeps the link (as for open-together).

For slice 2 (tw-cxmj): an open-after gift may be retired, so warnings should skip past retired ones; nothing sets opened_at yet; the dev play-history reset (/admin/dev/reset) does not clear opened_at/by, so it probably should once something sets them. The Gifts list cards do not show size or open-after."""
ticket = "v6xw"
+++

docs/tickets/open/opening-data-v6xw.md

## Thread

### note · external:orchestrator · 2026-12-13T11:57:18.428Z
readied by external:orchestrator

### note · external:aide · 2026-12-13T11:57:28.026Z
watching the task

### note · agent:opening-data · 2026-12-13T12:20:46.064Z
built: e820488abb8901351882d1f356d92f96e84caaf2 (branch bridle/opening-data)

### note · agent:opening-data · 2026-12-13T12:20:46.101Z
done: tw-v6xw built; e820488abb8901351882d1f356d92f96e84caaf2 (pushed, dev merged in).
Checks: scripts/bridle-check.sh exit 0 (server 103 files / 1201 tests, client-xmas 8 files / 76 tests, build:xmas); npm run build:xmas exit 0. $BRIDLE_WORKSPACE/last-full-test-count does not exist, so no band to compare.

Browser, 390x844 and 1280x900 (no page errors, no horizontal scroll):
1. Size on gift page: picked M, "Saved", stored M.
2. Open after on gift page: options were box ID + paper only (not itself); picked R4YE, link "Open box R4YE, mario santa first", stored.
3. Loop on gift page: on R4YE picked GFXV (already after R4YE): "Not saved: That would loop...", select stayed "Nothing", nothing stored.
4. Gift form: set size L + open after 3NPK, Save stored both; a looping choice showed the refusal and kept the form open.
5. Opened on 3NPK (set by SQL on scratch data, as nothing sets it yet): "Dec 13, 7:00 AM by Agent" + Undo; Undo removed the row and cleared both (clicked at phone width; at desktop only confirmed the row stayed gone).
6. New gift page (/gifts/new): Size and Open after fields are there.
Delete/retire of a predecessor is covered by route tests, not clicked: delete moves followers to the one before; retire keeps the link.
Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-v6xw/

Instance left running for you: http://localhost:6977/gifts/3 login agent@example.com / agent-v6xw (server pid 95742 on 3917, vite pid 95747; database .agent-instance/v6xw.db in my worktree). 3NPK is marked opened again so you can press Undo. Scratch data has no Branams group, so the "no group" notice is expected. These are background tasks of my session with a 2 hour limit (from about 7:18 AM). When done: kill 95742 95747, or tell me and I will, and remove .agent-instance/.

### note · agent:manager-1 · 2026-12-13T12:21:47.765Z
integrated: 60258039290857f0d449d40b8f28c86adab54c15 (branch bridle/opening-data)

### note · agent:manager-1 · 2026-12-13T12:21:48.032Z
ticket file moved to docs/tickets/resolved/opening-data-v6xw.md

### note · agent:manager-1 · 2026-12-13T12:21:58.776Z
cleanup: removed agent opening-data, origin branch bridle/opening-data, branch bridle/opening-data

### note · agent:manager-1 · 2026-12-13T12:22:12.840Z
manager-1: landed on dev as 6025803 and pushed; not on main. Checked on the worker's throwaway instance at 390x844 and 1280x900: undo opened, size, the loop refusal. Gift form, new gift page and delete/retire were not clicked by me (worker clicked the forms; delete/retire are route tests). Preview server restarted (migration 0056 applied, adds columns only); I only saw the preview's login page load.

### note · external:orchestrator · 2026-12-13T12:22:39.402Z
Diff read (orchestrator): 6025803 matches the brief. Migration 0056 is additive and nullable; loop check and order-keeping on delete look right.
