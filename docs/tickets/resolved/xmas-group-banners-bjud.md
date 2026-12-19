---
id: tw-bjud
title: "Xmas: group the banners; unfinished games show red on the home buttons"
kind: feature
created: 2026-12-19
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-daaw]
related: []
resolved: 2026-12-19T19:42:19Z
---

## The ask

Stop the red banners piling up for a player who is behind: the alert moves onto the home page's game buttons, and the banner is at most one box for games and one for clues. Filed by advisor xmas for the human, 2026-12-19, who agreed the design in conversation.

"Game" here is a daily game: password, Connections, Snowflake (rule xmas-words).

### The human's words, 2026-12-19 (verbatim)

> another ask: the banners get really annoying after a few days if anyone is running behind. Then need some grouping.

On the proposal below (advisor's, with plain count text on the buttons):

> I'm happy with one banner or fewer banners, if we move the alert-styule into into the games themselves, then unfished should show in our red color style

### The problem

`client-xmas/src/words/NewBanner.tsx` shows one red box per never-opened game and one per unseen clue, on every page but a game's own. Four days behind can be 12 boxes.

### What to build

**Home page, the three game buttons** (`client-xmas/src/player/MyGiftsPage.tsx`):

- A game with anything unfinished shows its button in the banner's red alert style, with a count: "3 unfinished", and "NEW today" when today's is not opened yet.
- With nothing unfinished the button keeps its present look and says "All done" (no such line when that game has had none released).
- **Unfinished**: released, not solved, and still playable by that player. A half-done game counts; a locked (lost) one does not.
- The button opens the game's list as now. With exactly one unfinished it names the day ("Sun, Dec 20") and opens that game.

**The banner**:

- Games: at most one box, counting only today's games the player has not opened: "3 new games to play. Tap to see." (singular right), leading to the home page. Not shown on the home page, where the buttons say it. Older unfinished games never make a banner.
- Clues: at most one box for all new clues, whatever they came from: "2 new clues. Tap to see.", leading to `/hunt`. A typed step waiting with no new clue keeps its own wording, in the same single box. Not shown on `/hunt`, as now.
- The unlocked present box does not change.
- Still no banner on a game's own screen, nor the clue box on a clue tag's page (`/c/<id>`).

"Today" is the site's day, from 6 AM Eastern, as the server decides it, including the preview's fake date.

### Must not change

- What marks a game or a clue as seen, the NEW marks in the lists, the calendar, and View As recording nothing.
- Nothing shows before the games are on, or to a login outside the family.

### Order

tw-daaw (xmas-clues-page) changes the same home page and the clue page: build this after it.

### Done when

- Tests: the count per game (not started, half done, solved, locked, future), today against older, one against several, and the clue box merging clues from different sources.
- Checked in a browser at phone width, in each color theme: a player four days behind, one with a single unfinished game, and one all done.
- The xmas-gifts spec, `llm-context.md`, and `openapi.yaml` if the API changes, updated.
- On dev and running on the preview; its data is kept. Not to production without the human's go.
