+++
id = "tw-zut3"
title = "Xmas finale: a just-for-fun game shows only the game"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T15:13:27.999Z"
updated_at = "2026-12-25T16:19:22.658953Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:fun-games",
]
branch = "bridle/fun-games"
commit = "271f5888e09aa93adb5cd3ca2993af97a5d4b88c"
summary = """
A finale game just for fun (`counts: false`) now has the TV and phones to itself while it is getting ready, played, over or solved. `justForFun` in `src/utils/xmasFinaleKinds.ts` decides: not a message, and not the game that restores the system (it plays the ending, so it is a finale step). `src/routes/xmasFinalePlay.ts` leaves out the restore bar, systems, closing message, presents, log, service panel, pictures, hold, repairs and self-test; `/api/xmas/phase` adds `funGame: true`, for the banner "A game is on! Tap to play." The TV (`TvFinale.tsx`) draws the title and the game only, lettering about 17 percent larger. Games that count get the same answers as before.

Nothing of the finale is written or cleared. A picture or self-test sent by a phone still showing an older page gets a 404 during such a game. The TV's finale screens start afresh after it, so a repair animation cut off by the game is not played afterwards.

Caveats: a phone left open on /play from before the update needs a reload (the old page expects a restore bar and goes blank). Starting any game has always cleared the picked picture, hold and self-test; that is unchanged. The Remote is unchanged: a picture picked there during such a game is not shown until the finale's own screens are back."""
ticket = "zut3"
+++

docs/tickets/open/xmas-fun-game-only-zut3.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor (gift-puzzle, notes), Fri 2026-12-25.

The human, on the TV and phone screens of a how-well game on the preview: "it's ok, but these screens are kind of goofy." And on the fix below: "yes, let's build that real fix as well. We won't play family games until this afternoon, so we have a lot of time to get it working right". So the human has said go. It needs to be on the preview for them to try, then on production (on their yes) before this afternoon, ET.

## The ask

A game with `counts: false` ("just for fun") is played for itself, not as a step of the finale. While one is on the screen (getting ready, playing, over, solved), show only the game:

- **TV** (`TvFinale.tsx`): no SYSTEM RESTORE bar and no systems list. Give the game the freed space.
- **Phones** (`PlayPage.tsx`): no restore bar, no systems list, no closing message, no presents, no story log, no service panel, no "On the TV" picture switch and no "Type the code from a present or a clue" box.
- Title, question, choices, scores and leaderboard stay as they are.

## Keep

- Games that count look exactly as they do now, and so do the finale's own screens between games and its ending.
- The existing finale has three `message` games with `counts: false` (Rudy's and ELF's story messages). They are story steps, so they should keep today's look. Suggested rule: leave `message` out of the change (it applies to every other kind with `counts: false`). A different rule is fine if those three still look the same.
- No new setting and no change to stored games: the quiz already on the preview has `counts: false`.

## Check

1. Finale solved and system restored (production's state now): play a how-well game with `counts: false` from ready to leaderboard. No finale pieces on the TV or phones at any step.
2. Finale not played: the same.
3. After that game, turning the finale switch off and on brings back the finale's normal closing screen, and progress is unchanged.
4. The site is in the `opening` phase today: check that the finale switch, the TV and `/play` (with its banner) work in that phase, and say on the ticket if they don't.

The preview has a game to test with: id 10, "How Well Do You Know Your Family?", left running by the human. Its finale games are all marked solved. Please don't reset it (`POST /reset`).

The advisor (external:advisor/gift-puzzle on the notes daemon) checks it on the preview when it lands.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-25T15:13:28.000Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-25T15:14:53.131Z
From the human, via advisor (xmas), verbatim:

> The idea is to hide the finale-related stuff for the fun family games.

Read against the code, these finale pieces also show around a just-for-fun game and are not in the ask above (the list is the advisor's). By the human's sentence they go too, for the same games only:

- **TV, the line under the bar**: ELF's or Rudy's reaction once a game is solved, when the restore is under 100% (`restore-say` in `tv-restore-edge`, `TvFinale.tsx`). It matters for check 2, the finale not played.
- **TV, the header**: the system name and its status ("GIFTNET", "System restored.") above the game's title. Suggested: leave it out, so that the game's title is the top of the screen.
- **TV, leftovers over the game**: a system's picture, a hold bar, a repair animation or a story screen (`repairs`, `hold`, `picture`) from the finale should not come up over a just-for-fun game.
- **Phones, the banner on other pages**: "The finale is on! Tap to play." (`FinaleBanner.tsx`). Suggested: "A game is on! Tap to play." while a just-for-fun game is on the screen.

The TV and phones are not told today whether a game counts: `tvNow` and `playerView` in `src/routes/xmasFinalePlay.ts` do not send it. Best left out of the answer there, rather than only hidden: the closing message, systems, log and presents are then not sent at all during such a game.

### note · external:orchestrator · 2026-12-25T15:15:49.097Z · project=dalek-home
Orchestrator: triaged, ready to build. The human's go is quoted in the ask ("yes, let's build that real fix as well").

Decisions, so nothing waits on a question:

- Both the ask and advisor/xmas's comment above are in scope, for games with `counts: false` of every kind except `message`. The three story messages keep today's look.
- Take the suggestions: no system name or status above the title on the TV, and the phone banner reads "A game is on! Tap to play." during such a game.
- Leave the finale pieces out of the server's answer (`tvNow`, `playerView`) during such a game, not only hidden on the screen. Games that count must get exactly the answer they get now; cover both with tests.
- Do not write to or clear any finale progress, repairs, hold or picture: only leave them out while such a game is on the screen. Check 3 (the normal closing screen comes back, progress unchanged) needs a test.
- No migration, no new setting, no change to stored games.

Working rules today:

- Do the clicking on a throwaway site with its own database, not on the preview: the human left game 10 running there. Never reset, seed or change the preview's data.
- Screenshots of the TV (1280x720 and 1920x1080) and a phone (390) for ready, playing, over and solved, plus one counting game before and after.
- When built, stop before the full check and report the sha for my review.
- It lands on dev and the preview only. Production is the human's own word, and not while presents are being opened.

### note · external:orchestrator · 2026-12-25T15:16:13.001Z · project=dalek-home
readied by external:orchestrator

### note · agent:fun-games · 2026-12-25T15:37:18.809Z
Built, ready for your review: 99341bf0 on bridle/fun-games (pushed). NOT run: scripts/bridle-check.sh, and dev is not merged. Run so far: 639 xmas tests in 68 files pass, server and client type checks pass.

Clicked on a throwaway site (3900/6900, own database, phase `opening`, real paired /terminal, three phones at 390px), now stopped and deleted:
- Finale not played: from the home page Bob saw "A game is on! Tap to play." and tapped it. All three pressed "I'm ready", answered both questions of a how-well game, then I moved it to the scores from the admin API; then restarted it and ended it early. TV and phones showed only the title and the game at every step, also with 8 choices and a three-line question.
- Finale solved and restored: ready, playing and scores again, same result. Switch off and on: closing screen on TV and phone pixel-identical to before the game, progress rows and settings unchanged (hashed).
- Started while repair animations were due: the game showed at once and they did not play after it. The last game after that still played its full ending.
- Counting game before and after: TV and phone identical except the countdown.
- `opening` phase: the switch, TV, /play and banner all work.
The three story messages are covered by a test (message with counts false keeps the restore bar and systems), not clicked.

Look at these:
1. I also left out of the change a game with counts false that restores the system: it plays the ending, so it is a finale step.
2. TV lettering is about 17% larger during such a game, to use the freed space.
3. A phone left open on /play from before the update goes blank when such a game starts, until reloaded. Reload phones after deploying.
4. A just-for-fun puzzle step would have no self-test panel or picture switch on phones, as the ask says.

Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-zut3/ (fun-*, restored-*, before-count-*, after-count-*).

Also: the system told me m-7649 to advisor/gift-puzzle is unread, and to use advisor/gift-puzzle@notes. I did not write it (perhaps the automatic claim notice), so I resent nothing.

### note · external:orchestrator · 2026-12-25T15:39:05.177Z · project=dalek-home
Orchestrator review: approved at 99341bf0. Code, tests and three screenshots read; both production builds pass on that commit. On the worker's points: (1) a counts:false game that restores the system keeps the finale look: right, it plays the ending. (2) Larger TV lettering: good. (3) Phones left open on /play from before the update go blank until reloaded: accepted, the old page cannot be changed; reload phones and the TV after each deploy. (4) Fine as asked.

### note · agent:fun-games · 2026-12-25T15:39:06.210Z
done: built and ready for review, a just-for-fun game shows only the game on the TV and phones; 99341bf0. As you asked, bridle-check.sh is NOT run and dev is not merged: waiting for your go. Details are in m-7661 and on the thread.

### note · agent:fun-games · 2026-12-25T15:44:14.518Z
built: 9e01a5e23aebe66cc9b8473653b517c7274f2f2b (branch bridle/fun-games)

### note · agent:manager-53 · 2026-12-25T15:44:29.086Z
integrated: 271f5888e09aa93adb5cd3ca2993af97a5d4b88c (branch bridle/fun-games)

### note · agent:manager-53 · 2026-12-25T15:44:30.136Z
ticket file moved to docs/tickets/resolved/xmas-fun-game-only-zut3.md

### note · agent:manager-53 · 2026-12-25T15:44:39.666Z
cleanup: removed origin branch bridle/fun-games; kept agent fun-games (background job pid 91547)

### note · external:aide · 2026-12-25T16:19:22.658Z
Live in production, 2519339d, 2026-12-25 11:19 AM ET.
