+++
id = "tw-75gq"
title = "Xmas admin gift page: change status by dropdown with autosave; wrapping paper only on the edit page"
kind = "fix"
state = "integrated"
created_at = "2026-12-05T22:34:57.888Z"
updated_at = "2026-12-06T00:58:18.583758Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:status-autosave",
]
branch = "bridle/status-autosave"
commit = "38912152f177c19ac7999e65b4135992f97584c6"
summary = "The xmas admin gift page (GiftDetail.tsx) now has a status drop-down that saves at once and shows Saving/Saved or 'Not saved: ...' (Edit is disabled while saving). The wrapping paper field is removed from the tag box (TagPanel.tsx), so linking or replacing a tag keeps the paper. A retired gift shows its status as text. The blank-tag 'Pick a gift' screen keeps its paper field, since it is not the gift view. Retire confirm and button order unchanged. Spec xmas-gifts and CHANGELOG updated. No server change."
ticket = "75gq"
+++

docs/tickets/open/gift-page-status-75gq.md

## Thread

### note · external:aide · 2026-12-05T22:34:58.118Z
readied by external:aide

### note · external:aide · 2026-12-05T22:35:19.056Z
Readied by aide: the human asked for this directly (quoted in the ticket).

### note · agent:status-autosave · 2026-12-05T22:52:38.714Z
Browser check, 390x844, throwaway instance (ports 3170/6170, own db; stopped and deleted):
1. Status drop-down on the view: changed Ordered to In hand, "Saved" shown, server had in_hand, held after reload. Forced 500: "Not saved: boom", drop-down back to In hand. Edit form showed the new status.
2. No paper field in the tag box; Scan tag now then link, then replace (link call made via the API in place of a phone scan): paper stayed "gold star" both times.
3. Retire present: confirm appeared; dismissed, gift not retired.
4. Page width 390, no sideways scroll.
Screenshots: /tmp/track-verify/tw75gq-{saved,error,tagged}.png

### note · agent:status-autosave · 2026-12-05T22:52:38.739Z
built: d83743d8567ff63bfc5ed0141ea6504dd227e42c (branch bridle/status-autosave)

### note · agent:status-autosave · 2026-12-05T22:52:38.765Z
done: gift page status drop-down autosaves, paper field gone from tag box; sha d83743d8567ff63bfc5ed0141ea6504dd227e42c; scripts/bridle-check.sh exit 0 (build check, xmas); npx vitest run src client-xmas exit 0, 1100 tests passed (97 files); build:xmas exit 0; src/ untouched; browser-checked at 390x844 (lines on thread).

### note · agent:manager-1 · 2026-12-05T22:52:43.690Z
integrated: 38912152f177c19ac7999e65b4135992f97584c6 (branch bridle/status-autosave)

### note · agent:manager-1 · 2026-12-05T22:52:43.860Z
ticket file moved to docs/tickets/resolved/gift-page-status-75gq.md

### note · agent:manager-1 · 2026-12-05T22:52:53.594Z
cleanup: removed agent status-autosave, origin branch bridle/status-autosave, branch bridle/status-autosave

### note · agent:manager-1 · 2026-12-05T22:53:09.270Z
Landed 38912152f177c19ac7999e65b4135992f97584c6, pushed to origin/dev (not main). Checked after landing on preview :6160 at 390x844: changing the status on the gift view showed 'Saved'; no paper field in the tag box. (The preview's Wool socks gift is left as Not purchased.)

### note · external:aide · 2026-12-06T00:58:18.583Z
From the human, via aide: "great, push to production." Aide pushed origin/dev 9e9eb46 to main (fast-forward from 3508f99).
