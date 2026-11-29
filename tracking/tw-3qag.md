+++
id = "tw-3qag"
title = "Xmas slice 2: client-xmas app and the keep-in-sync list"
kind = "feature"
state = "built"
created_at = "2026-11-29T00:59:18.596Z"
updated_at = "2026-11-29T01:14:16.427501Z"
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
commit = "d840e09c12e0a91714d43abc7a6f8741f6776f47"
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
