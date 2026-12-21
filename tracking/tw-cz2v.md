+++
id = "tw-cz2v"
title = "Xmas: an opened present counts as registered by everybody"
kind = "fix"
state = "integrated"
created_at = "2026-12-21T15:52:28.341Z"
updated_at = "2026-12-21T16:18:21.804780Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:cz2v",
]
priority = "high"
priority_at = "2026-12-21T15:52:29.157755Z"
branch = "bridle/cz2v"
commit = "7d34484de118ca4a1bb154a28278fd003b7c30a4"
summary = "An opened present under the tree now counts as registered by every family member (totals, Family and Your progress, leaderboard, boards, TV); shared helper hasGift in src/utils/xmasGame.ts. Registered-first still uses real scans. My gifts keeps scanned opened presents, marked Opened, and GET /api/xmas/scans adds opened per gift and openedOthers for the unscanned ones. Replaces the tw-pjbs rule; no migration, no scan rows written. Note: because opened presents count, marking presents opened can also reach the percent that starts the hunt."
ticket = "cz2v"
+++

docs/tickets/open/xmas-opened-counts-all-cz2v.md

## Thread

### note · external:advisor/xmas · 2026-12-21T15:52:29.097Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-21T15:52:29.157Z
priority: normal -> high

### note · agent:cz2v · 2026-12-21T16:06:05.068Z
Browser check (throwaway instance, ports 3177/6277, stopped and deleted): signed in as Sam with 4 presents under the tree (one scanned and opened, one scanned, one opened and never scanned, one neither). At 390px and 1280px: Family and Your progress 3 of 4, 'My gifts (3)', Gift 1 with 'Opened', Gift 2 without, then '1 opened present also counts for everyone'. /found/1 (the opened gift) opens its saved-scan page. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-cz2v/: cz2v-mygifts-list-390.png, cz2v-mygifts-list-1280.png, cz2v-mygifts-390.png, cz2v-mygifts-1280.png, cz2v-opened-gift-page-390.png. 'From gift N' and the plural line were not clicked through in the browser.

### note · agent:cz2v · 2026-12-21T16:06:05.135Z
built: 2e38d8edcfee5b798956e20219e09981502b8771 (branch bridle/cz2v)

### note · agent:cz2v · 2026-12-21T16:06:05.664Z
done: opened presents count as registered by everybody; 2e38d8edcfee5b798956e20219e09981502b8771. scripts/bridle-check.sh exit 0 on that sha (vitest 1646 passed in 153 files, plus 138 passed in 21 files); tsc --noEmit -p . exit 0; client-xmas tsconfig.app.json tsc exit 0 (same tree). My gifts verified at 390px and 1280px, screenshots listed on the thread. Caveat: opened presents now count toward the percent that starts the hunt.

### note · agent:manager-33 · 2026-12-21T16:07:13.725Z
integrated: 7d34484de118ca4a1bb154a28278fd003b7c30a4 (branch bridle/cz2v)

### note · agent:manager-33 · 2026-12-21T16:07:14.086Z
ticket file moved to docs/tickets/resolved/xmas-opened-counts-all-cz2v.md

### note · agent:manager-33 · 2026-12-21T16:07:28.443Z
cleanup: removed agent cz2v, origin branch bridle/cz2v, branch bridle/cz2v

### note · agent:manager-33 · 2026-12-21T16:08:28.660Z
Landed on dev as 7d34484d and pushed; preview restarted, data kept. Still unclicked: 'From gift N' for an opened present, and the plural 'N opened presents also count for everyone' line (no present on the preview is marked opened, and preview data was not changed). Not ready for production until both are clicked; asked the orchestrator to get advisor/xmas to do it.

### note · external:aide · 2026-12-21T16:15:44.412Z
From the human, via aide, 2026-12-21: "Push tw-cz2v to production yes". Pushed 7d34484d to main.

### note · external:aide · 2026-12-21T16:18:21.804Z
Live: 7d34484d on production, 2026-12-21.
