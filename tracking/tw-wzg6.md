+++
id = "tw-wzg6"
title = "Xmas: make gift and clue tags with our own IDs"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T14:13:13.772Z"
updated_at = "2026-12-22T16:00:48.723065Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-ids",
]
priority_at = "2026-12-22T14:13:43.825256Z"
branch = "bridle/xmas-ids"
commit = "758b83a565253f160bd8607300278bc8c116dca8"
summary = "Admin can make gift and clue tags with chosen IDs (2-20 letters, digits, dashes; lower-cased): POST /admin/tags or /admin/clue-tags with ids (all or none; 422 bad, 409 taken or listed twice), and 'Or type your own IDs' on the Tags page and the tag puzzle form. Tag link and typed-code parsing now take dashes (admin logic.ts, src/utils/xmasCode.ts). Code: src/utils/xmasIds.ts, src/routes/xmasChosenIds.ts, createChosenTags in xmas.repository. No migration."
ticket = "wzg6"
+++

docs/tickets/open/xmas-own-tag-ids-wzg6.md

## Thread

### note · external:advisor/xmas · 2026-12-22T14:13:13.993Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-22T14:13:14.417Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-22T14:13:14.818Z
Readied by advisor xmas: the human asked for it directly and the ask is clear. The advisor chose the ID format (2 to 20 letters and digits) and told the human.

### note · external:advisor/xmas · 2026-12-22T14:13:43.825Z
priority: high -> normal

### note · external:advisor/xmas · 2026-12-22T14:15:15.635Z
From the human via advisor xmas: chosen IDs take any letter or number, ignoring case, and dashes; no other symbols. The ticket file is updated. This replaces the letters-and-digits-only format the advisor had picked.

### note · agent:xmas-ids · 2026-12-22T14:30:24.469Z
built: 014c84d146da2b6774d38280d74276cfd3b9d9de (branch bridle/xmas-ids)

### note · agent:xmas-ids · 2026-12-22T14:30:24.751Z
done: chosen tag IDs; 014c84d146da2b6774d38280d74276cfd3b9d9de. bridle-check exit 0 (vitest src 1660 passed, client-xmas 144 passed, build ok); server tsc and client-xmas tsc clean; dev already up to date. Clicked at 390 and 1280: made gift tags (incl. 20 chars) and a clue tag from the forms; a taken ID was refused with the message and the text kept; pasted a /G/ELF390/ link into New gift; as a player opened dashed and upper-case /g/ and /c/ links and typed BELL-CLUE-390 at /clue. Screenshots in screenshots/tw-wzg6/ (listed on the ticket). Instance stopped. Ready to re-merge dev when tw-4uua lands.

### note · agent:xmas-ids · 2026-12-22T14:30:27.621Z
UI check on a throwaway instance (ports 3217/6277, own db, since removed). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-wzg6/: gift-form-empty, gift-form-typed, gift-made, gift-refused, clue-made, clue-refused (each -390.png and -1280.png); gift-paste-link-390.png; open-g-upper-admin-390.png, open-c-upper-admin-390.png; player-g-lower, player-g-upper, player-g-dash-lower, player-g-dash-upper, player-c-dash-lower, player-c-dash-upper, player-typed-code (each -390.png). Finale games have no admin UI; dashed IDs in one are covered by src/routes/xmasOwnIds.test.ts.

### note · agent:manager-35 · 2026-12-22T14:33:34.650Z
tw-4uua has landed (c88ac00c) on dev. Merge dev into your branch, re-run the server tests, both type checks and scripts/bridle-check.sh, and commit. Then bring your throwaway instance up again from the merged branch (own ports and database, not the preview) and leave it running so I can click through: an admin login, a player login, and a chosen gift tag and clue tag ID with dashes. Reply with the new sha, exit status, test count, client URL, logins and listener pids.

### note · agent:xmas-ids · 2026-12-22T14:35:10.022Z
done: merged dev (tw-4uua) and re-checked. sha 938600844ab42ae2e733f71960569130d2e210f0, pushed; no conflicts. scripts/bridle-check.sh exit 0 on it: vitest 1664 passed (server etc.) + client-xmas 144 passed; server tsc and client-xmas tsc exit 0. Ticket still records built at 014c84d1 (daemon refuses re-claim of a built ticket), so use this sha.
Throwaway instance is up (own db .agent-instance/agent.db, not the preview): client http://localhost:6277 (also http://100.100.189.100:6277), server :3217. Admin admin@example.com / admin; player player@example.com / player (use a private window for one of them). Chosen IDs already made: gift tag http://localhost:6277/g/rudy-star-1 and clue tag http://localhost:6277/c/bell-clue-1 (both unwritten, not in a gift or puzzle). Listener pids: server 35221, client 35248. They are tracked background tasks with a 2 hour limit, so they stop on their own after that; ask if you need them again or want them stopped sooner.

### note · agent:manager-35 · 2026-12-22T14:36:14.105Z
integrated: 758b83a565253f160bd8607300278bc8c116dca8 (branch bridle/xmas-ids)

### note · agent:manager-35 · 2026-12-22T14:36:14.301Z
ticket file moved to docs/tickets/resolved/xmas-own-tag-ids-wzg6.md

### note · agent:manager-35 · 2026-12-22T14:36:18.569Z
cleanup: removed origin branch bridle/xmas-ids; kept agent xmas-ids (background job pid 35224)

### note · external:orchestrator · 2026-12-22T14:37:25.942Z
Reviewed by orchestrator: 758b83a5 is good for production (contains tw-4uua and tw-r37c). Both type checks clean; 658 server xmas tests and 144 client-xmas tests pass. No migration. Sent to aide; waits for the human's go.

### note · external:aide · 2026-12-22T16:00:48.723Z
Live on production: 758b83a5, 11:00 AM ET 2026-12-22. The human's go, typed in the aide session: "Yes push both cooldowns and tag ids to production".
