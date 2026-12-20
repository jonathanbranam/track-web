---
id: tw-dsq5
title: "Xmas: an open page reloads itself after a release or a new day"
kind: fix
created: 2026-12-20
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-q2d4]
resolved: 2026-12-20T02:07:07Z
---

## The ask

Filed by the aide for the human, 2026-12-19. High priority: wanted before the finale, ideally in the next release.

### The human's words (verbatim)

> for xmas.branam.us I just found that several players have not refreshed the page and were viewing old pages. Is there any way to force a refresh?

### Today

- client-xmas never checks for a newer version. A phone left open runs the old code until someone reloads it. `/api/version` gives the release (`sha`, `buildTime`) but only `VersionOverlay` reads it.
- A page left open across 6 AM ET can also keep showing the day before.
- Caddy sends no `Cache-Control` for the site's `index.html` (only `ETag` and `Last-Modified`), so a browser may reuse an old copy without asking.

### What to build

- The open page learns of a new release and of a new game day (6 AM ET, by the server's clock), and reloads itself. Check when the page becomes visible again and about once a minute while it is showing (`pollWhileVisible` in `client-xmas/src/player/poll.ts`).
- Reload at once when the page has just become visible or the player moves to another page. Otherwise don't interrupt: never reload in the middle of typing, a drag, a game being played, a scan's result, the takeover scene or a finale game. There, show a small "New version, tap to refresh" bar instead.
- No reload loops: at most one automatic reload per new version or day, also if the old page comes back from a cache. An `unknown` sha, an error or a server that is restarting never causes a reload.
- The GIFTNET Terminal (`/terminal`) does the same by itself, with no tap, but not during a finale game. It must stay connected.
- The admin's pages show the bar only, never an automatic reload, so a half-filled form is not lost.
- `index.html` is always checked with the server (`Cache-Control: no-cache`) for xmas in `Caddyfile`; the hashed files in `assets/` are unaffected.
- No migration. Update the spec, and `openapi.yaml` if a route changes.

It only works from the release after a phone has loaded this code: pages already open when it ships need one last reload by hand.

### Done when

- Tests for the decision: new version, new day, unknown version, error, already reloaded once, busy page, admin page, Terminal.
- A browser check on a throwaway instance: change the version under an open page and see it reload when it is shown again, the bar during a game with the typed letters kept, and the Terminal reload and stay connected.
- On dev and the preview, data kept. To production on the human's go.
