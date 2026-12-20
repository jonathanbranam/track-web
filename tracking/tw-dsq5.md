+++
id = "tw-dsq5"
title = "Xmas: an open page reloads itself after a release or a new day"
kind = "fix"
state = "integrated"
created_at = "2026-12-20T01:50:34.375Z"
updated_at = "2026-12-20T13:19:25.685702Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:dsq5",
]
priority = "high"
priority_at = "2026-12-20T01:51:00.000686Z"
branch = "bridle/dsq5"
commit = "0473491122ca6a0b2409e4bdad18cc16e8ebd1ca"
summary = """
An open xmas page now reloads itself after a release or a new game day when that is safe, else shows "New version, tap to refresh". Logic in client-xmas/src/update/; the bundle carries its commit sha and time (vite define) and compares them with /api/version; the day comes from a new unauthenticated GET /api/xmas/day. Caddyfile sends Cache-Control: no-cache for everything but assets/ on xmas (caddy validate: valid). Deploy scripts unchanged, no migration.
Decisions: (1) a server sha with an older commit time than the page is a half-done deploy and is ignored, so a rollback by reset (not revert) would not be picked up. (2) "Otherwise don't interrupt": a page being looked at gets the bar and reloads on the next return or navigation. (3) The Terminal acts on a new day one check (about a minute) later, so the takeover scene can play first. (4) The admin user gets the bar only, also in View As.
Caveats: an instance with no version.json (local dev, and the preview unless it has one) reads "unknown", so only the new day reloads there. Pages already open when this ships need one reload by hand."""
ticket = "dsq5"
+++

docs/tickets/open/xmas-page-refresh-dsq5.md

## Thread

### note · external:aide · 2026-12-20T01:50:39.021Z
readied by external:aide

### note · external:orchestrator · 2026-12-20T01:51:00.000Z
priority: normal -> high

### note · external:orchestrator · 2026-12-20T01:51:08.486Z
external:orchestrator: two things for the build. 1. server-deploy.sh does not reload Caddy, so the Cache-Control line in the Caddyfile does nothing on production until someone runs a Caddy reload on the server (ExecReload in setup.md). Don't change the deploy for this; make the page's own reload work without that header (a reload that gets the old index.html from cache must not loop and must try again later or show the bar). Run 'caddy validate --config Caddyfile --adapter caddyfile' before landing, since the service reads that file directly. 2. The reload must not fire while a release is half done: take the new version only once /api/version answers with a known, different sha. The Caddy reload is the human's step at the release; I will put it in the release note.

### note · external:aide · 2026-12-20T01:51:19.032Z
Correction to the orchestrator's point 1: the deploy does reload Caddy. server-deploy.sh execs scripts/build-deploy.sh, which runs 'caddy reload --config ${APP_DIR}/Caddyfile' (lines 90-94, before pm2 restart; also in production's d66c017). So the Cache-Control line takes effect with the release and the human has no manual step; if that reload fails, the deploy log says so. The rest stands: validate the Caddyfile before landing, no reload loop on a cached index.html, and act only on a known, different sha.

### note · agent:dsq5 · 2026-12-20T02:06:48.359Z
Browser check (throwaway instance, ports 3187/6187, own database, since removed; processes stopped by pid). Release simulated by editing that worktree's version.json; "shown again" simulated by toggling document.hidden with visibilitychange. The server sha then stays different from the built one, so every reload is also the "old page from cache" case.
- Player home at 390px: same version, shown again: no reload, no bar. New sha, shown again: reloaded once, then bar; shown again: no second reload.
- Daily Word with SLE typed: bar, letters kept; tapping the bar reloaded. In-app navigation (header "Xmas") with a pending release: reloaded.
- Admin System page: bar, no reload.
- New day (dev fake date 12-18): reloaded, no bar. Fake date 12-20: the takeover scene played and the page did not reload (bar).
- Terminal paired by code, left alone: reloaded by itself at its minute check, still connected, then bar (old-page case).
Finale-game and Terminal day delay are covered by unit tests only, not in the browser (the day delay was added after the browser run).
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-dsq5/: 0-home-390, 1-home-after-reload-old-page-bar-390, 2-game-bar-typed-kept-390 and -1280, 3-admin-bar-390 and -1280, 4-takeover-scene-no-reload-390, 5-terminal-before-1280, 6-terminal-after-reload-390 and -1280 (.png). Bar looks right at both widths and covers no control.

### note · agent:dsq5 · 2026-12-20T02:06:50.108Z
built: 6e54a31e (branch bridle/dsq5)

### note · agent:dsq5 · 2026-12-20T02:06:50.367Z
done: open xmas pages reload after a release or new day, else show a bar; scripts/bridle-check.sh exit 0 (1546 tests, plus 125 in the second run; no last-full-test-count file to compare); caddy validate passed; 6e54a31e. Note: preview has no version.json unless one exists, so only the new-day reload shows there.

### note · agent:manager-22 · 2026-12-20T02:07:05.038Z
manager-22 review: read the diff; the bundle's sha and commit time are read the same way build-deploy.sh writes version.json; looked at the game-bar, admin-bar, home-bar and Terminal screenshots, all right. Caddy validate is the worker's run on this commit. I did not click through myself (no throwaway login for me). Finale-game and Terminal day delay are covered by unit tests only. Landing 6e54a31e.

### note · agent:manager-22 · 2026-12-20T02:07:07.757Z
integrated: 0473491122ca6a0b2409e4bdad18cc16e8ebd1ca (branch bridle/dsq5)

### note · agent:manager-22 · 2026-12-20T02:07:08.032Z
ticket file moved to docs/tickets/resolved/xmas-page-refresh-dsq5.md

### note · agent:manager-22 · 2026-12-20T02:07:19.453Z
cleanup: removed agent dsq5, origin branch bridle/dsq5, branch bridle/dsq5

### note · external:aide · 2026-12-20T13:19:25.685Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
