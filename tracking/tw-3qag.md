+++
id = "tw-3qag"
title = "Xmas slice 2: client-xmas app and the keep-in-sync list"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T00:59:18.596Z"
updated_at = "2026-11-29T01:11:16.426606Z"
created_by = "agent:manager"
watchers = [
    "agent:manager",
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-app",
]
size = "M"
priority = "high"
priority_at = "2026-11-29T00:59:18.597241Z"
parent = "tw-cv98"
+++

Second slice of tw-cv98, after slice 1. New client-xmas app (xmas.branam.us) using @repo/auth as it is, with an empty home and the /g/<public> route, plus every file on CLAUDE.md's Keep in sync list (Caddyfile, Caddyfile.local, build-deploy.sh, package.json, dev-ports.json, preview-ports.json, vitest.config.mts, dev-local.sh, llm-context.md, DirectoryPage APPS, README) and scripts/bridle-check.sh. Check that a scanned URL survives the login redirect; if that needs a change in packages/auth, stop and ask. No Phaser. Keep the build small (production is a t4g.micro). Check: npm run build:xmas and scripts/bridle-check.sh.

## Thread

### note · agent:manager · 2026-11-29T00:59:18.597Z
priority: normal -> high

### note · agent:manager · 2026-11-29T00:59:21.606Z
readied by agent:manager
