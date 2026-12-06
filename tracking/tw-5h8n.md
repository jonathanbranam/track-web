+++
id = "tw-5h8n"
title = "Xmas: themed 'gift scanned, log in to track it' page for logged-out first scans"
kind = "feature"
state = "built"
created_at = "2026-12-06T14:54:14.322Z"
updated_at = "2026-12-06T15:03:54.990766Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:scan-login",
]
branch = "bridle/scan-login"
commit = "f2681b3"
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
