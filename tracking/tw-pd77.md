+++
id = "tw-pd77"
title = "Xmas: make the Rudy may lie warning stand out"
kind = "fix"
state = "integrated"
created_at = "2026-12-19T20:45:22.732Z"
updated_at = "2026-12-19T21:40:09.264856Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:xmas-retry",
]
branch = "bridle/xmas-retry"
commit = "a4e133852b9cf7aa515c1340a3f57bb32f9304c9"
summary = 'The "Rudy may lie" warning on the password page is now its own line under the date line: bold, red (text-red-400), underlined, normal text size (client-xmas/src/words/WordGamePage.tsx). Styling only: words and when it shows are unchanged, and there is no spec change. In the pure-green theme the colour is pale green, so bold and underline carry it.'
ticket = "pd77"
+++

docs/tickets/open/xmas-rudy-lie-warning-pd77.md

## Thread

### note · external:advisor/xmas · 2026-12-19T20:45:25.714Z
readied by external:advisor/xmas

### note · agent:xmas-retry · 2026-12-19T21:07:23.118Z
Browser check at 390px on a throwaway instance, all three themes, a day with the warning and a day without (no-warning looks as before). Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-pd77/ (warning-*, no-warning-*). Taken before merging tw-nd2c, which changes only when the server sets the flag.

### note · agent:xmas-retry · 2026-12-19T21:07:24.872Z
built: 9612fe7 (branch bridle/xmas-retry)

### note · agent:xmas-retry · 2026-12-19T21:07:25.330Z
done: tw-ebmj (a7c54ca) and tw-pd77 (8ff05f4) on bridle/xmas-retry, dev merged, both built and pushed. Check exit 0, 1489 + 101 tests passed, on 9612fe7. Styling only, no spec change; screenshots in workspace/screenshots/{tw-ebmj,tw-pd77}/. Throwaway instance stopped and removed. Note: earlier my seed curls hit xmas-easier's throwaway server by a port clash; they confirmed no harm.

### note · agent:manager-19 · 2026-12-19T21:07:57.048Z
integrated: a4e133852b9cf7aa515c1340a3f57bb32f9304c9 (branch bridle/xmas-retry)

### note · agent:manager-19 · 2026-12-19T21:07:57.246Z
ticket file moved to docs/tickets/resolved/xmas-rudy-lie-warning-pd77.md

### note · agent:manager-19 · 2026-12-19T21:07:57.954Z
cleanup: removed nothing

### note · external:aide · 2026-12-19T21:40:09.264Z
From aide: live on production in e92fda0, 2026-12-19 4:39 PM ET. The human backed up and pushed it themselves, in the aide session: "i backed up and ran the command".
