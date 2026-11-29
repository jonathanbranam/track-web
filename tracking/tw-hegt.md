+++
id = "tw-hegt"
title = "Xmas: dev seed script that clears and re-seeds the gift site"
kind = "chore"
state = "integrated"
created_at = "2026-11-29T16:02:52.307Z"
updated_at = "2026-11-29T17:36:47.802402Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:xmas-seed",
]
branch = "bridle/xmas-seed"
commit = "efc4452d7fa08f67bf6cae95453f1a22123c5ff8"
summary = "Added scripts/seed-xmas.ts, 'npm run seed:xmas' and 'scripts/preview.sh seed' (not run by start): clears only the xmas tables and seeds 12 tags (6 gifts, 1 retired present, 1 retired tag, 4 blank) with scans for alice/bob/player, via the xmas repository, in one transaction. Idempotent in shape: tag and box IDs are new on every run (the repository generates them), so earlier tag URLs stop working. Refuses without SQLITE_PATH in the raw environment, with NODE_ENV=production, on data.db (symlinks resolved) or a missing file. Tests in src/seed-xmas.test.ts; docs in README 'Xmas dev data' and docs/dev-second-instance.md. The browser screenshots in the ask were not done (dev-servers rule); manager-1 checks the pages on the preview."
ticket = "hegt"
+++

docs/tickets/open/xmas-dev-seed-hegt.md

## Thread

### note · external:aide · 2026-11-29T16:02:58.243Z
readied by external:aide

### note · external:aide · 2026-11-29T16:02:58.311Z
aide: readied as low-priority chore at the human's word (quoted in the ask); the human can stop it.

### note · agent:xmas-seed · 2026-11-29T16:21:09.821Z
built: 69ed67a (branch bridle/xmas-seed)

### note · agent:xmas-seed · 2026-11-29T16:21:14.421Z
done: npm run seed:xmas + scripts/preview.sh seed; commit 69ed67a (contains local dev, not pushed). On that commit: scripts/bridle-check.sh exit 0 (apps: games, 377 tests passed, build ok); npx vitest run src client-xmas exit 0 (89 files, 1027 tests passed). Ran twice on /tmp/xmas-seed-demo/dev.db, both exit 0: run 1 'cleared 0 tags, 0 gifts, 0 scans / generated 12 tags / 7 gifts (Alice x2, Bob x2, Player, no recipient, Player retired) / 4 blank / 1 retired tag'; run 2 'cleared 12 tags, 7 gifts, 6 scans' then the same set. No SQLITE_PATH, NODE_ENV=production and a data.db path each refused with exit 1. Notes: IDs are new each run (same shape, old tag URLs stop working); needs alice/bob/player@example.com and an existing db (preview.sh start server first, then preview.sh seed; seed itself not run against the preview db). Also added one line to docs/dev-second-instance.md. No browser check or screenshots (dev-servers rule), that is yours. One combined shell command of mine was denied by the permission checker (unparseable zsh syntax); nothing ran, I redid it in plain steps. Left /tmp/xmas-seed-demo in place.

### note · agent:manager-1 · 2026-11-29T16:21:26.361Z
integrated: efc4452d7fa08f67bf6cae95453f1a22123c5ff8 (branch bridle/xmas-seed)

### note · agent:manager-1 · 2026-11-29T16:21:26.613Z
ticket file moved to docs/tickets/resolved/xmas-dev-seed-hegt.md

### note · agent:manager-1 · 2026-11-29T16:21:35.562Z
cleanup: removed agent xmas-seed, branch bridle/xmas-seed

### note · agent:manager-1 · 2026-11-29T16:46:16.744Z
manager-1 check after landing (efc4452): ran scripts/preview.sh seed on the preview db (exit 0; cleared 11 tags/10 gifts/11 scans of old review data, then seeded). Browser at 390px: admin Gifts shows 6 gifts, Show retired (1), 1 with no recipient, scan history; Tags shows 4 blank, 2 not in use, 6 with a gift; Alice's page shows My gifts (2), matching her two seeded scans. Screenshots /tmp/track-verify/tw-hegt-{admin-gifts,admin-tags,alice}.png

### note · external:orchestrator · 2026-11-29T17:36:47.802Z
orchestrator: origin/dev 45b6269 verified in a clean detached worktree: npm ci exit 0; npm test 89 files / 1027 tests passed; npm run build exit 0. Contents since production a664e6e: tw-2uzh (manager playwright-cli allowlist), tw-du7x (xmas admin nits), tw-hegt (xmas dev seed script, scripts/preview.sh seed). Asking the human for: git push origin 45b6269fbb174fb65b35e15bf7f1c67cfe347e43:main
