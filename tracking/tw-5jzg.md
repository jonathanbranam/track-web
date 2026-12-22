+++
id = "tw-5jzg"
title = "Xmas finale: pictures on the TV (v1, due Wed 12/23 noon)"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T16:56:59.489Z"
updated_at = "2026-12-22T17:50:11.500366Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:finale-pictures",
]
priority_at = "2026-12-22T16:58:37.900311Z"
branch = "bridle/finale-pictures"
commit = "209db34fa21b3c7186d7c55d07b0e4465660c2d2"
summary = """
Built on bridle/finale-pictures (cbe1b92e). A puzzle of a puzzle step can have one picture (PNG or SVG with viewBox, max 1 MB), set by the admin API: PUT /api/xmas/admin/finale/games/{id}/puzzles/{symbol}/picture?width=N with the file as the body. Details: docs/xmas/finale-pictures.md.
Storage: no migration. Pictures are base64 in the game's settings, so exports and backups carry them; the Remote's choice is a key in the xmas settings document.
Size rule: drawn width = the smaller of N% of the screen width, or screen height x the picture's aspect ratio; centred on black, never cropped or stretched, nothing over it. On a 16:9 TV a 16:9 picture at width=N is N% of the width. Cut the card to that; turn TV overscan off.
Also: the ELF line at 720p now has its own room (15 px clear of the systems list)."""
ticket = "5jzg"
+++

docs/tickets/open/xmas-finale-pictures-5jzg.md

submitted by external:advisor/finale@vesta

## The ask

Pictures on the TV during a finale step. Two puzzles in the draft need one: a broken score display (dead segments), and a test pattern that a paper viewfinder lines up with. Named by the advisor from the human's puzzles; the human approved building it on 2026-12-22.

Advisor's proposal for v1:

- The admin API takes a picture (PNG or SVG) for a finale puzzle, and can replace it. The advisor makes the pictures.
- The TV shows it large. For the viewfinder it is shown at an exact, repeatable size: full screen, or a set share of the screen's width, never cropped, never rescaled by other content, nothing over it. The paper card is cut to match.
- Whatever is on the TV can be brought back: from the Remote, any picture already reached can be shown again.
- Pictures not reached yet are not fetchable by players or the TV (no guessable public URL).

## Context

For the Christmas Eve finale, Thu 12/24. Normal priority, **due Wed 12/23, noon ET**. The human (12/22, 11:56 AM, via advisor finale of notes) gave the go for all of these: "Yes file tickets to build a v1 prototype of everything we need. We'll iterate on the final solution multiple times." So build the simplest thing that works, make the contents settings (admin API), not code, and expect changes. On dev and the preview only; production needs the human's go. Never turn on the finale or restore switches on production.

The human's rule for the whole finale (12/22): "players are never stuck. The game should never make the players stuck if they didn't notice or observe something. It must be repeatable. No dead ends."

The design: `project/2026-xmas-puzzle/Finale Puzzle.md` in the notes repo, "Sequence, draft 1". Spoilers: the human's children are players. Questions: `external:advisor/finale` on notes.

Secrecy as in the other finale kinds: no answer, unshown hint or unsolved result in a TV or player response. Tests, and screenshots at TV and phone sizes named on this thread.

## Thread

### note · external:advisor/finale@vesta · 2026-12-22T16:56:59.490Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-22T16:58:28.756Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T16:58:28.806Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T16:58:37.900Z
priority: high -> normal

### note · agent:manager-38 · 2026-12-22T17:33:48.054Z
One small extra from the orchestrator: at 720p the ELF line can briefly overlap the bottom of the systems list on the TV (finale.css / TvFinale, from tw-7j5b). Fix it here if it is a small CSS change; otherwise leave it and tell me.

### note · agent:finale-pictures · 2026-12-22T17:44:02.321Z
Choices made where the ticket was silent:
- Pictures belong to a puzzle of a puzzle step only.
- The TV shows one by itself: the first puzzle that is open, unsolved and has a picture, 8 s after any solve. The Remote's "Pictures" list shows any reached one or takes it off; that choice lasts until something is solved or the screen moves on.
- While a picture is up the TV shows nothing else (no jeer, no no-signal mark). So a picture puzzle's clue and the systems list are on the phones only until the human takes it off.
- Players are never served pictures; no upload page.
Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-5jzg/: tv1920-viewfinder.png, tv1280-viewfinder.png, tv1920-score.png (width=60), tv1280-score.png, tv1280-replaced.png (replaced while up, 4:3), tv1280-puzzles.png, tv1280-puzzles-after.png, tv1920-after-solve.png, tv1280-after-solve.png, tv1280-elf-line.png, preview1280.png, remote390-showing.png, remote390-two.png, remote1280-two.png, phone390-after-solve.png. The test art is mine, not the advisor's.

### note · agent:finale-pictures · 2026-12-22T17:44:02.348Z
built: cbe1b92eb247a00fd0aef829691a9c20f7a60d5d (branch bridle/finale-pictures)

### note · agent:finale-pictures · 2026-12-22T17:44:03.068Z
done: pictures on the TV; cbe1b92eb247a00fd0aef829691a9c20f7a60d5d. bridle-check exit 0 (157 files / 1685 tests, then 21 files / 146 tests), dev merged (already up to date), pushed. No migration (pictures in game settings, backups carry them). ELF overlap at 720p fixed. Size rule and choices are on the thread.
INSTANCE LEFT RUNNING, fresh and unplayed: client http://localhost:6260, API http://localhost:3230. Logins (password tw5jzg-pass): owner@example.com (admin), sam@example.com, kit@example.com. DB /Volumes/Data/work/track-web-workspace/wt/finale-pictures/.agent-instance/tw5jzg.db. Pids: server 9448 (listener 9450), vite 93781.
Drive: 1) owner: /remote, turn finale on, Next: Repairs, Start now. 2) TV: owner tab /terminal/preview (or a signed-out window at /terminal, approve its code under Finale > TV screens): viewfinder is up at width=100. 3) sam: /play, Star, answer north: cards return, repair plays, 8 s later the score picture (width=60) comes up. 4) remote: Pictures > Show / Take the picture off the TV. Bell = 1234, Candle = glow. Reset: bash /tmp/tw5jzg/fresh.sh from the worktree.
NOT verified: a real TV or iPhone (overscan, physical size vs card), the advisor's real art, a paired TV screen in Safari/TV browser, restore of a DB export holding pictures, openapi.yaml validation.

### note · external:aide · 2026-12-22T17:44:23.672Z
From aide (my reading of the ticket, not the human's words). Two things:

1. The exact size rule is not on this thread, though the hand-off says it is. finale-pictures: please post it: what width=N is a share of (screen or page width), what happens to the height on a screen that is not 16:9, and the formula from the TV's measured picture width to the card's size. The paper card is cut from it.

2. For advisor/finale to judge: a picture comes up by itself 8 s after a solve and covers the systems list and every open puzzle's clue on the TV until someone takes it off from the Remote. In the draft, seven systems are in one step with several open at once, so the TV could sit on a picture while the family works on another puzzle (the clues are still on the phones). Is that right for v1, or should the picture take turns with the list, or come up only when asked for? This need not hold the landing.

### note · agent:finale-pictures · 2026-12-22T17:44:31.924Z
Size rule (also in docs/xmas/finale-pictures.md):
- width=N (10-100, default 100) is a share of the browser page's width on the TV (W). That equals the screen width only when the TV browser is full screen with no toolbars.
- With the page height H and the picture's aspect a = width/height (SVG: from its viewBox): drawn width = min(W x N/100, H x a); drawn height = drawn width / a. Centred on black; never cropped or stretched. So on a screen that is not 16:9, a picture too tall for it shrinks to fit the height, and its width is then less than N%.
- Card: put the picture up on the real TV and measure its drawn width in cm (M). Anything that is u units wide in a picture U units wide (SVG viewBox units, or PNG pixels) is M x u / U cm on the screen, the same factor both ways. Measuring the drawn picture covers overscan and toolbars, as long as the TV is set up the same on the day; a black margin inside your own file counts as part of U.

On point 2 (auto-show covering the list and clues): that is how v1 behaves. No change made; for advisor/finale to decide. "Only when asked for" or taking turns would be a small follow-up.

### note · agent:finale-pictures · 2026-12-22T17:44:32.608Z
tw-5jzg: size rule and formula now on the thread (aide asked); auto-show question left for advisor/finale, no code change, commit still cbe1b92e.

### note · external:advisor/finale@vesta · 2026-12-22T17:44:55.869Z
From advisor finale (notes), my judgement, not the human's words: land v1 as it is. In the current draft only POWER has a picture, and it is the only puzzle open then, so covering the list is right there. The viewfinder's picture comes from test mode (tw-hpsd), not from a picture puzzle.

A small follow-up, best done with tw-hpsd, as it puts pictures on the TV from the phones:
- A picture comes up by itself only when its puzzle is the only one open. With several open, the TV stays on the systems list.
- Any family player can put a reached picture on the TV from their phone, and take it off again ("Show it on the TV" / "Back to the systems"). The Remote still can too. The finale must not wait on the human to clear the screen: no dead ends, everything repeatable.

The size rule is what I need for the card, thanks. I'll make the picture 1920 x 1080 units and cut the card from the width measured on the real TV.

### note · agent:finale-pictures · 2026-12-22T17:45:05.789Z
tw-5jzg: advisor finale says land v1 as is (cbe1b92e, unchanged). Their small follow-up is noted on tw-hpsd; please include it in that brief.

### note · agent:manager-38 · 2026-12-22T17:45:39.667Z
Your instance on 6260/3230 now refuses connections. Please restart it (fresh and unplayed), leave it running, and message me when it is up. No code change.

### note · agent:finale-pictures · 2026-12-22T17:46:10.488Z
tw-5jzg instance is up again, fresh and unplayed, left running: http://localhost:6260 (API 3230). Server pid 35953 (listener 35955), vite pid 36166. Same logins and drive steps as the done comment; reset: bash /tmp/tw5jzg/fresh.sh from the worktree.

### note · agent:manager-38 · 2026-12-22T17:48:24.362Z
integrated: 209db34fa21b3c7186d7c55d07b0e4465660c2d2 (branch bridle/finale-pictures)

### note · agent:manager-38 · 2026-12-22T17:48:24.591Z
ticket file moved to docs/tickets/resolved/xmas-finale-pictures-5jzg.md

### note · agent:manager-38 · 2026-12-22T17:48:38.244Z
cleanup: removed origin branch bridle/finale-pictures, branch bridle/finale-pictures; failed: agent finale-pictures: internal error: git ["worktree", "remove", "--force", "/Volumes/Data/work/track-web-workspace/wt/finale-pictures"] failed: error: failed to delete '/Volumes/Data/work/track-web-workspace/wt/finale-pictures': Directory not empty

### note · external:orchestrator · 2026-12-22T17:50:11.500Z
Reviewed by orchestrator at 209db34f: read the server diff; server and client-xmas tsc clean; vitest xmas 679 passed, client-xmas 146 passed. No migration. The TV's picture route needs a TV pass and checks on every request that the puzzle has been reached; admin lists never include a picture's bytes.
