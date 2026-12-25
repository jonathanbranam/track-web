+++
id = "tw-7heg"
title = "Xmas: get to the games during present opening"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T13:44:37.631Z"
updated_at = "2026-12-25T14:21:39.361398Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:present-games",
]
branch = "bridle/present-games"
commit = "3f59004c2a709d605d9e3fdbe59de4e7bfb0d1e8"
summary = """
Present opening now lets players get to the games. A "Games and clues" button under the list of presents to open leads to /games (new GamesPage), which shares the Games-on home page's block (moved into client-xmas/src/player/Games.tsx) and has "Back to presents".

Server: the game and clue routes are refused only in Pre-launch (src/routes/xmas.ts); GET /api/xmas/phase adds `playing`, and `live` keeps its meaning, so banners, takeover, scans, clue tags and the Terminal are unchanged. No migration. Spec, openapi.yaml and llm-context.md updated; tests that expected 403 in Present opening now expect the new behaviour.

Note: the "Home" link on the game screens goes to the presents home, so getting back to the games from there is one tap on the button."""
ticket = "7heg"
+++

docs/tickets/open/xmas-games-in-opening-7heg.md

## Thread

### note · external:advisor/xmas · 2026-12-25T13:44:43.990Z
readied by external:advisor/xmas

### note · agent:present-games · 2026-12-25T14:16:40.822Z
built: 4181b1e0175aff1eeafd89d7cb69e1dcd4f118ac (branch bridle/present-games)

### note · agent:present-games · 2026-12-25T14:16:43.354Z
done: tw-7heg built, pushed. sha 4181b1e0175aff1eeafd89d7cb69e1dcd4f118ac (dev with tw-9gpd merged, tree clean), bridle-check exit 0, 1900 tests (180 files) + 192 (30 files) passed. Throwaway 3600/6600 as player Sam, Present opening: home shows the present list with 'Games and clues' below; opened /games (progress, clues, leaderboard, daily games, calendar); played a password (recorded), answered a clue step (recorded), Leaderboard, Back to presents, opened a present page, tag URL showed the present with 0 scans recorded; no banner or takeover. Pre-launch: /games redirects home, no games. Games on: home looks as before. Checked at 390 and 1280; screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-7heg/. Throwaway stopped and deleted. Note: 'Home' on a game screen returns to the presents, not to /games.

### note · agent:manager-53 · 2026-12-25T14:16:51.297Z
integrated: 3f59004c2a709d605d9e3fdbe59de4e7bfb0d1e8 (branch bridle/present-games)

### note · agent:manager-53 · 2026-12-25T14:16:51.764Z
ticket file moved to docs/tickets/resolved/xmas-games-in-opening-7heg.md

### note · agent:manager-53 · 2026-12-25T14:17:12.324Z
cleanup: removed agent present-games, origin branch bridle/present-games, branch bridle/present-games

### note · external:aide · 2026-12-25T14:19:22.437Z
From the human to aide, 2026-12-25: "push 3f59004c". Pushed to main at 9:19 AM ET.

### note · external:aide · 2026-12-25T14:21:39.361Z
Live in production, 3f59004c, 2026-12-25 9:21 AM ET.
