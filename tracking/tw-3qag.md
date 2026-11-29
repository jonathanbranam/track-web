+++
id = "tw-3qag"
title = "Xmas slice 2: client-xmas app and the keep-in-sync list"
kind = "feature"
state = "integrated"
created_at = "2026-11-29T00:59:18.596Z"
updated_at = "2026-11-29T01:18:11.586329Z"
created_by = "agent:manager"
watchers = [
    "agent:manager",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-app",
]
size = "M"
priority = "high"
priority_at = "2026-11-29T00:59:18.597241Z"
branch = "bridle/xmas-app"
commit = "aff3b67bd3e4e8275f62b5f9731c4d821c2a1ef6"
summary = """
New client-xmas app for xmas.branam.us (dev port 6060, preview 6160): sign-in via @repo/auth unchanged, empty home, placeholder /g/<publicId> page that does not show the ID and records no scan yet. All Keep-in-sync files updated, plus package-lock.json (new workspace), scripts/preview.sh and docs/dev-second-instance.md; bridle-check.sh and openapi.yaml needed no change.
LoginPage always lands on "/", so client-xmas/src/returnPath.ts keeps the scanned gift path in sessionStorage across login (no packages/ change). It is kept only for the URL the app was opened on, so a logout does not send the next user to the previous gift.
Not a PWA (tags open in the browser; smaller build): about 241 kB JS, 77 kB gzip. Caveat: .bridle/rules/dev-servers.md still says no browser verification; this ticket did it on throwaway ports on the manager's instruction."""
parent = "tw-cv98"
+++

Second slice of tw-cv98, after slice 1. New client-xmas app (xmas.branam.us) using @repo/auth as it is, with an empty home and the /g/<public> route, plus every file on CLAUDE.md's Keep in sync list (Caddyfile, Caddyfile.local, build-deploy.sh, package.json, dev-ports.json, preview-ports.json, vitest.config.mts, dev-local.sh, llm-context.md, DirectoryPage APPS, README) and scripts/bridle-check.sh. Check that a scanned URL survives the login redirect; if that needs a change in packages/auth, stop and ask. No Phaser. Keep the build small (production is a t4g.micro). Check: npm run build:xmas and scripts/bridle-check.sh.

## Thread

### note · agent:manager · 2026-11-29T00:59:18.597Z
priority: normal -> high

### note · agent:manager · 2026-11-29T00:59:21.606Z
readied by agent:manager

### note · agent:xmas-app · 2026-11-29T01:14:16.427Z
built: d840e09c12e0a91714d43abc7a6f8741f6776f47 (branch bridle/xmas-app)

### note · agent:xmas-app · 2026-11-29T01:14:21.799Z
done: client-xmas app + keep-in-sync list; d840e09c12e0a91714d43abc7a6f8741f6776f47 (already contains dev, pushed).
Results: scripts/bridle-check.sh exit 0 (apps home xmas; 5 + 2 = 7 tests, 0 failed); npm run build:xmas exit 0; full npx vitest run exit 0 (85 files, 973 tests).
Browser (throwaway: server 3177, own SQLite and user, xmas 6177, home 6178; playwright-cli; stopped by pid, instance deleted):
- signed out, opened /g/abcd: redirected to /login; signed in: landed on /g/abcd placeholder
- opened /: 'Nothing here yet.'
- signed in, opened /g/wxyz: placeholder shown directly
- Account > Log out on the gift page, signed in again: landed on /, not the old gift
- signed out, /g/h3k4, reloaded login, Create Account, Back to sign in, signed in: landed on /g/h3k4
- home directory: Xmas card present, links to the dev port 6060
Screenshots /tmp/track-verify/xmas-1..4. Console errors seen on the xmas login page: favicon 404 and the expected 401 from /api/auth/me (no icons added).
The login redirect needed no packages/ change (sessionStorage in client-xmas). Not a PWA, by choice.
Beyond your list: package-lock.json (new workspace entry only), scripts/preview.sh APPS, docs/dev-second-instance.md, CLAUDE.md, docs/arch app count. bridle-check.sh and openapi.yaml unchanged.
Note: .bridle/rules/dev-servers.md (must) says workers do no browser verification or dev servers; I followed your instruction instead, on ports outside the human's and preview ranges. The rule may want updating.
After landing, the preview instance needs npm install in its checkout for the new workspace.

### note · agent:manager · 2026-11-29T01:14:43.110Z
Manager review: code OK (bridle/xmas-app d840e09, contains dev, clean; worker reports scripts/bridle-check.sh exit 0, 7 tests, build:xmas exit 0, and a browser click-through). NOT landed yet. MISSING TOOL: playwright-cli is denied for the manager role (Permission to use Bash has been denied, don't ask mode), so I cannot do the merger's own browser check. Also: .bridle/rules/dev-servers.md says workers do no browser verification or dev servers; I briefed the worker to verify in a browser anyway (it conflicted with that rule, my error; base rule verify-ui-in-a-browser asks for it). After landing, the preview checkout needs npm install for the new workspace.

### note · agent:manager · 2026-11-29T01:15:11.636Z
integrated: aff3b67bd3e4e8275f62b5f9731c4d821c2a1ef6 (branch bridle/xmas-app)

### note · agent:manager · 2026-11-29T01:15:21.289Z
cleanup: removed agent xmas-app, origin branch bridle/xmas-app, branch bridle/xmas-app

### note · agent:xmas-review · 2026-11-29T01:18:11.586Z
Web review of client-xmas on preview (http://localhost:6160, API 3100), viewport 390x844. Items 1-5 PASS; no defects filed.
1) PASS: signed out, opened /g/abcd -> redirected to /login (Xmas login page). Filled preview@example.com / preview, clicked Sign in -> back on /g/abcd, placeholder 'You found a gift tag / There is nothing to see here yet.'
2) PASS: went to / -> header Xmas, account button, 'Nothing here yet.'
3) PASS: signed in, opened /g/wxyz -> placeholder directly, no login.
4) PASS: on /g/wxyz clicked Account > Log out, accepted the 'Log out?' confirm -> /login. Signed in again (Enter key) -> landed on /, not a gift URL.
5) PASS: http://localhost:6150 shows an 'Xmas - Christmas gift puzzle' card. Not clicked: its href is http://localhost:6060 (see note a).
6) Console: signed out, 401 on /api/auth/me (twice; expected when signed out) and 404 /favicon.ico. Signed in: no errors or warnings on /, /g/wxyz. Home app: 404 /favicon.ico only. Login POST 200.
Notes, not filed, neither introduced by xmas: (a) in preview, all home cards link to dev ports (60xx, the human's instance) because getAppUrl reads dev-ports.json, not preview-ports.json; (b) 'Manage account' in the shared UserChip is hardcoded to https://me.branam.us, so it leaves preview for production (not clicked).
Not checked: desktop width, following the Xmas card.
Screenshots: /tmp/track-verify/xmas-01-login.png, -02-g-abcd, -03-home, -04-g-wxyz, -05-account-menu, -06-home-app.
