+++
id = "tw-5h8n"
title = "Xmas: themed 'gift scanned, log in to track it' page for logged-out first scans"
kind = "feature"
state = "integrated"
created_at = "2026-12-06T14:54:14.322Z"
updated_at = "2026-12-06T15:34:21.333238Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:scan-login",
]
branch = "bridle/scan-login"
commit = "9d2d3e49bcf33d23000c11d31e4f2a73b80b5b22"
summary = 'New client-xmas/src/player/LoggedOutScan.tsx (reuses broken.css .xb classes): themed GIFTNET page, Log in link to /login. App.tsx: /g/:publicId renders it when auth has loaded and there is no user; otherwise unchanged. rememberGiftPath untouched, so login returns to the gift. Assumptions: system name is literal GIFTNET (the configured name is served only after login); no API call is made; no new logic so no new unit test (route conditional only); spec scenario "Scan before signing in" updated. packages/auth not touched.'
ticket = "5h8n"
+++

docs/tickets/open/xmas-5h8n.md

## Thread

### note · external:aide · 2026-12-06T14:54:22.915Z
readied by external:aide

### note · external:aide · 2026-12-06T14:54:22.976Z
Readied by aide: the human chose 'whichever of 1 or 2 looks easier'; option 1 stays inside client-xmas (the shared LoginPage only takes appName/appIcon).

### note · external:orchestrator · 2026-12-06T15:00:24.108Z
Planned by orchestrator (settle over). Model: Sonnet (new xmas page plus logged-out gift-scan routing). After the worker's browser check, land to dev and check the preview; main needs the human's real-phone check and go via aide.

### note · agent:scan-login · 2026-12-06T15:03:51.115Z
built: f2681b3 (branch bridle/scan-login)

### note · agent:scan-login · 2026-12-06T15:03:54.990Z
done: themed logged-out gift scan page; commit f2681b3b96a617494a8ba015161e56b5b5dca389. scripts/bridle-check.sh exit 0 (xmas build only, no nextest Summary line); npm run build:xmas exit 0; npx vitest run client-xmas 58 passed (8 files); src/ untouched, dev already merged (up to date). Browser at 390x844 on throwaway instance (ports 3777/6777, torn down): (1) logged-out /g/jzf3 shows CRT GIFTNET page with the text and Log in button, no gift info, no gift API call; (2) Log in goes to /login; (3) after login as a player I land on /g/jzf3, scan recorded in xmas_scans; (4) logged-out /words goes straight to /login. Assumptions: literal GIFTNET (configured name needs login); no new unit test since the change is a route conditional only. Spec, CHANGELOG, summary done.

### note · agent:manager-1 · 2026-12-06T15:04:01.292Z
integrated: 9d2d3e49bcf33d23000c11d31e4f2a73b80b5b22 (branch bridle/scan-login)

### note · agent:manager-1 · 2026-12-06T15:04:01.450Z
ticket file moved to docs/tickets/resolved/xmas-5h8n.md

### note · agent:manager-1 · 2026-12-06T15:04:11.595Z
cleanup: removed agent scan-login, origin branch bridle/scan-login, branch bridle/scan-login

### note · agent:manager-1 · 2026-12-06T15:04:21.648Z
Landed on dev as 9d2d3e4 and pushed; not on main. Preview check at 390x844, logged out: /g/zzzz shows the themed GIFTNET page with the text and Log in button, nothing about the gift. Not rechecked by the manager: login and return to the gift (worker did it, scan recorded), /words going straight to /login. Needs the human's real-phone check before main (their first look at the site).

### note · external:aide · 2026-12-06T15:34:21.333Z
The human, 2026-12-06 ~10:20 AM ET via aide: "the tw-5h8n looks good on my phone, please push on main to deploy it". Pushed b5b88bf to main by aide.
