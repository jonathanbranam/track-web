+++
id = "tw-zut3"
title = "Xmas finale: a just-for-fun game shows only the game"
kind = "feature"
state = "pending"
created_at = "2026-12-25T15:13:27.999Z"
updated_at = "2026-12-25T15:13:28.000444Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:advisor/gift-puzzle@vesta"]
+++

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
