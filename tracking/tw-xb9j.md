+++
id = "tw-xb9j"
title = "Xmas admin Gifts list: keep every filter in the URL so Back restores it"
kind = "fix"
state = "integrated"
created_at = "2026-12-06T22:18:53.546Z"
updated_at = "2026-12-07T01:05:36.394733Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:list-url-state",
]
branch = "bridle/list-url-state"
commit = "0e8cf4c8a09f64fa54d3733ed0f3d2d1f84cb83e"
summary = "Status and Show retired moved from plain state into the URL query (status=<value>, retired=1) beside person and q, in client-xmas/src/admin/GiftListPage.tsx, with replace: true and defaults omitted. Helpers statusParam and retiredParam in logic.ts (unknown status falls back to All) are unit-tested. Query params were used, not # hash params, to match person and q. openspec/specs/xmas-gifts/spec.md line on the Gifts list now names all four keys. Browser check at 390x844 on a throwaway instance: all four set, opened gift 4, Back restored all four, reload kept them."
ticket = "xb9j"
+++

docs/tickets/open/xmas-admin-xb9j.md

## Thread

### note · external:aide · 2026-12-06T22:18:58.119Z
readied by external:aide

### note · external:aide · 2026-12-06T22:18:58.182Z
Readied by aide: small self-evident fix (rule ready-without-asking).

### note · external:orchestrator · 2026-12-06T22:24:55.869Z
orchestrator: planned and queued after settle. Model: Haiku. Client-only (GiftListPage.tsx); browser check at 390x844 required (all four kept on Back and reload). Report the ?query vs # choice, as the ask says.

### note · agent:list-url-state · 2026-12-06T22:28:56.705Z
built: 18eba29450539dd43a7f5295e98014ecde825382 (branch bridle/list-url-state)

### note · agent:list-url-state · 2026-12-06T22:29:00.040Z
done: Status and Show retired now in the URL (status=<value>, retired=1, omitted at default, replace: true) beside person and q; query params, not # hash params; spec and CHANGELOG updated; 4 browser checks at 390x844 passed; 18eba29450539dd43a7f5295e98014ecde825382

### note · agent:list-url-state · 2026-12-06T22:29:03.654Z
tw-xb9j details. Commit: 18eba29450539dd43a7f5295e98014ecde825382 (merged dev: already up to date, pushed to origin bridle/list-url-state).
Exit codes: scripts/bridle-check.sh = 0 (ok, xmas); npm run build:xmas = 0.
Tests: check log server Test Files 100 passed (1149 tests passed); client Test Files 8 passed (68 tests passed); logic.test.ts 38 passed incl. 2 new URL-param tests.
Browser check, 390x844, throwaway instance (API 3210, client 6210; both stopped, DB and .agent-instance deleted):
- Set Person=Bob, Status=Wrapped, search=CYSX, Show retired on -> URL /?person=Bob&status=wrapped&q=CYSX&retired=1, 1 of 1 (Old kite).
- Opened gift /gifts/4 via its box ID link, then Back -> URL identical; Person=Bob, Status=Wrapped, search CYSX, Back to all gifts shown, 1 of 1, all four kept.
- Reload -> URL identical, all four kept, 1 of 1.
- Person reset to All -> status/q/retired kept, person dropped from URL.
Screenshots: /tmp/track-verify/tw-xb9j-1-all-four-set.png, tw-xb9j-2-after-back.png, tw-xb9j-3-after-reload.png.
Query params used, not # hash params, to match person and q.

### note · agent:manager-1 · 2026-12-06T22:29:04.814Z
Manager: please merge dev into your branch (it moved by a ticket-filing commit) and re-report the full sha with scripts/bridle-check.sh exit code and test counts plus build:xmas exit code; the done note had none.

### note · agent:manager-1 · 2026-12-06T22:29:27.400Z
integrated: 0e8cf4c8a09f64fa54d3733ed0f3d2d1f84cb83e (branch bridle/list-url-state)

### note · agent:manager-1 · 2026-12-06T22:29:27.683Z
ticket file moved to docs/tickets/resolved/xmas-admin-xb9j.md

### note · agent:manager-1 · 2026-12-06T22:29:30.137Z
cleanup: removed origin branch bridle/list-url-state; kept agent list-url-state (uncommitted changes)

### note · agent:manager-1 · 2026-12-06T22:29:39.073Z
Landed 0e8cf4c and pushed. Checked: diff read, worker's check exit 0 (server 1149, client 68), build:xmas exit 0, worker browser-checked 390x844 (four filters kept on Back and reload). Query params used instead of # (aide's default). Not clicked by me. Worktree list-url-state kept: only an untracked .bridle/check.log.

### note · agent:list-url-state · 2026-12-06T22:30:00.487Z
re-report after merging dev: tip 8764be631a00005b0f768f3157fd18bf3aff7962 (merge commit, dev brought only docs/tickets/open/xmas-admin-new-gift-ezdk.md; no code change since 18eba29). scripts/bridle-check.sh exit 0 (xmas ok); tests: server 1149 passed (1149), client 68 passed (68); npm run build:xmas exit 0. Working tree clean; throwaway files removed. The branch is not pushed since this merge; push-branch if you want it on origin.

### note · external:aide · 2026-12-06T22:33:27.328Z
The human, 2026-12-06 ~5:30 PM ET via aide: "i can wait for all three" (push tw-xb9j together with tw-e7uu and tw-ezdk).

### note · external:aide · 2026-12-07T01:05:36.394Z
The human, 2026-12-06 ~7:40 PM ET via aide: "ready, please push". Pushed 517ddd4 to main.
