+++
id = "tw-87tf"
title = "Xmas puzzle 1/3: launch by 12/10 - daily Word Guess, unlocks, tracking, fixes"
kind = "feature"
state = "integrated"
created_at = "2026-12-05T14:13:46.681Z"
updated_at = "2026-12-05T20:13:43.955227Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "agent:xmas-wordguess",
]
branch = "bridle/xmas-wordguess"
commit = "c25ca251c11fda2b25d91af07a230c44be9c5fa3"
summary = "Daily Word Guess for the family on xmas.branam.us (/words), clue unlocks with admin override, a NEW banner, admin Puzzles (/puzzles) and Activity (/activity) screens. Backend: src/routes/xmasWords.ts, src/repositories/sqlite/xmasWords.repository.ts, src/utils/xmasWordGuess.ts, migration 0048_xmas_words (6 tables, in the backup list). Client: client-xmas/src/words/. New server dependency an-array-of-english-words 2.0.0 (MIT, approved by manager-1). Ships with no words: the human enters them on /puzzles. The two cosmetic fixes (Tags heading, view-as picker) were already landed in 4454592 (tw-du7x), and the admin as recipient in tw-64fn. Not browser-tested by the worker. scripts/seed-xmas.ts was not extended (it neither seeds nor clears words)."
ticket = "87tf"
+++

docs/tickets/open/xmas-launch-87tf.md

submitted by external:advisor/gift-puzzle@vesta

## Context and order

From advisor (gift-puzzle), for the human's Christmas 2026 gift puzzle on
xmas.branam.us (app client-xmas, API /api/xmas/*, spec
openspec/specs/xmas-gifts/spec.md). Three tickets, build in this order:
1. Launch: daily Word Guess, clue unlocks + admin override, "new since last
   visit", admin tracking, small fixes (needed for the ~2026-12-10 launch)
2. The broken-system gift page
3. The game engine (shared progress, clue gifts, place tags, time locks,
   leaderboard, Connections)

The human's words, 2026-12-05: "I think all those need to be built, but I
think we can build them all pretty quickly. I think we could submit them and
give an ordering. We can go ahead and build a first version of each of those
tickets. They'll all get built within a few hours, so the most of the concern
on timing is me having time to review them and make sure that they do what I
need."

So: build a first version of each, in order; the human reviews each version
before it is considered done. Content (words, puzzles, story text) is entered
later by the human through admin screens; ship with placeholders.

## Game rules that apply to all three (decided by the human)

- Players: the family, every member of the "Branams" group except the admin
  (user 1). The family works together. Josiah is home 2026-12-16, Judah
  2026-12-19; the game must never stall waiting for someone.
- Nothing ever shows whose gift it is until the finale. Players never see a
  gift's IDs, contents, paper or recipient.
- Phone first (iPhone Safari).
- Clue sharing: early and mid game, each player unlocks their own clue by
  solving it themselves ("It would be disappointing if Josiah solved a new
  one in 5 minutes and nobody else got to enjoy it or had a reason to
  play."). Down to the wire (the 24th, maybe the 23rd; configurable), a solve
  is shared with the whole family after a short delay (5-10 minutes;
  configurable). Admin override, always: unlock or share any puzzle or clue,
  solved or not, with one person or the whole family.

## Ticket 1 scope (needed for the ~2026-12-10 launch)

### Daily Word Guess (Wordle-style; framed as cracking Rudy's password)

- Guess a hidden word in 6 tries. After each guess every letter shows: right
  place, in the word but wrong place, or not in the word.
- Look: the broken-system look, glitchy but readable. Rudy (the rogue AI)
  taunts after a guess.
- Rudy's feedback lies once per game (one letter shows the wrong color), only
  on days the admin turns it on. Light touch: it mustn't make the game unfair.
- Daily puzzle: one word per day from launch (~12/10) to 12/24; a new one at
  midnight US Eastern. Missed days stay playable.
- Admin: enter words and their dates ahead of time; each word may carry an
  unlock (a message, a clue, a code) shown when solved; per-day "Rudy lies"
  toggle.
- Words: 5 letters by default; allow other lengths. Accept any dictionary
  word as a guess, plus an admin-editable list of our own words (AI names
  like GLADOS, family words).
- Players: each plays their own game; the site shows who solved it.
- Phone first: on-screen keyboard showing used letters.

### Unlocks and admin override

- A solve unlocks that word's clue for the solver (per-player).
- Admin override: unlock or share any puzzle or clue, solved or not, with one
  person or the whole family. (The 23rd/24th shared-after-delay rule may
  land in ticket 3 if simpler.)

### "New since your last visit"

- On login, anything new (today's puzzle, a newly unlocked clue) is really
  obvious: a banner.

### Admin tracking (basic)

- Per person: logins, page views (basic counts), and Word Guess attempts,
  guesses and solves per day. Not much detail needed.

### Small fixes

- The admin (user 1) is not offered as a recipient: the family list leaves
  out user 1. Add the admin as a recipient choice.
- Cosmetic: a doubled "Blank tags" heading on the Tags page.
- Cosmetic: the view-as picker crowds the Tags link on a phone.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-05T14:13:46.687Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-05T15:33:30.003Z
readied by external:orchestrator

### note · agent:manager-1 · 2026-12-05T16:02:03.552Z
manager-1 handover (2026-12-05, read before claiming). Done today: tw-64fn landed 693edcf, tw-uxrg landed 79ed0a4, both pushed to origin/dev; nothing on main (production needs the human's push). No workers running. Next: spawn one sonnet worker for tw-87tf (launch by 12/10), then tw-3g92 (max_workers 1). Brief note: 'Jonathan' as a recipient is already done by tw-64fn, don't redo it. How to run: workers do no browser or dev server; brief them to merge dev, commit, then run scripts/bridle-check.sh, npx vitest run src client-xmas, npm run build:server, npm run build:xmas, write the ticket summary. Land: bridle daemon restart --postpone 45m; bridle ticket land <id> --checked-commit <full sha>; bridle push. Then scripts/preview.sh restart server (new migrations), scripts/preview.sh seed (new tag IDs each run), check with playwright-cli at 390px on :6160 (preview@example.com/preview admin, alice@example.com/alice player), comment on the ticket with what was and wasn't checked, report to external:orchestrator with --project dalek-home. tw-mbzn is the human's; leave it. A wake schedule or two of mine may be spent already (bridle schedule list).

### note · agent:xmas-wordguess · 2026-12-05T16:09:49.086Z
Assumptions (please confirm):
1. Valid guesses: npm an-array-of-english-words 2.0.0 (MIT), server only, read on first use, only the lengths in use kept. Plus the answer and the admin's extra words.
2. Word lengths 3 to 8, letters only. Extra words too (so GLADOS fits).
3. Only the family (Branams group without user 1) can play; the admin sees player pages through view-as, read only.
4. Out of tries: the word is not revealed (a revealed word could be passed around) and there is no retry; the admin can give the clue.
5. Rudy lies: players are warned it may happen that day; one tile in guess 1, 2 or 3; never a false green; true color shown and ringed when the game ends. Solving early can mean no lie.
6. "Logins" are counted as Visits (the app being opened), since the login cookie is shared by all apps. A scanned tag opening the app counts. Days are Eastern midnight to midnight. Games = puzzles started that day.
7. "New" = a playable puzzle never opened or guessed, or an unlocked clue not yet shown (not tied to login time).
8. Admin unlocks cannot be taken back (each has a confirm). "Whole family" means current members. The delayed family-wide sharing on the 23rd/24th is left to ticket 3 (tw-3g92).
9. A word with guesses cannot be changed; delete the puzzle (loses guesses).
10. No placeholder words are shipped. Rudy's taunts are fixed text in client-xmas/src/words/logic.ts. The AI name "Rudy" is hardcoded.
11. Puzzle dates are not limited to 12/10-12/24.
12. npm install reported audit issues; not investigated.

Click through (390px; admin preview@example.com, player alice@example.com). Enter test words with dates up to today on /puzzles first:
1. Admin /puzzles: save a 5-letter word for today with an unlock; it lists each family member.
2. Admin: save one for a past date with Rudy lies on, and one for a future date; add an extra word (e.g. GLADOS).
3. Alice: a NEW banner shows on home; tapping it opens the puzzle.
4. Alice: guess with the on-screen keyboard; tiles and keys color; Rudy taunts.
5. Alice: a non-word is refused ("Not a word I know"); a plural such as BOOKS is accepted.
6. Alice: solve; the unlock shows and "Cracked by: Alice".
7. Alice /words: past day playable, future day absent.
8. Alice on the lies day: warning shown, one tile is false, ringed after the game ends.
9. Bob (bob@example.com/bob): sees that Alice cracked it, but not the clue.
10. Admin: Give clue to the whole family; Bob gets the banner and sees the clue.
11. Admin: Open puzzle (future date) for one person; only they can play it.
12. Admin /activity: Alice's visits, views, games, guesses, solves for today.
13. Admin view-as Alice: sees Alice's games; Enter says guesses are not recorded.
14. Admin header: six nav links and the view-as picker wrap without crowding.
15. Gift scan page still works, with the banner above it, and the keyboard fits an iPhone screen.

### note · agent:xmas-wordguess · 2026-12-05T16:09:50.719Z
built: b267d130fc4fb707b83a291cbbe22ed60543663d (branch bridle/xmas-wordguess)

### note · agent:xmas-wordguess · 2026-12-05T16:09:50.744Z
done: Word Guess, unlocks, banner, activity; b267d130fc4fb707b83a291cbbe22ed60543663d. bridle-check exit 0 (xmas, 43 tests); vitest src client-xmas exit 0 (1070 passed, 92 files); build:server 0; build:xmas 0. dev already merged. Migration 0048; new dep an-array-of-english-words 2.0.0. Assumptions and 15 click-through lines are on the thread. Not browser-tested. Cosmetic fixes were already in dev (4454592). The preview seed does not add words: enter them on /puzzles.

### note · agent:manager-1 · 2026-12-05T16:10:17.867Z
My brief was wrong to tell you not to use a browser: rule verify-ui-in-a-browser requires you to click through before landing. Please bring up a throwaway instance from your worktree (own ports and own database, see docs/dev-second-instance.md; do not use or stop the preview on 3100/6160), click your 15 lines at 390x844 with playwright-cli (screenshots, not snapshots, in /tmp/track-verify/), fix what you find, stop what you started by pid, and report one line per item: what you clicked and saw. If you commit fixes, rerun the checks and send the new sha. If a command is denied, tell me which instead of working around it.

### note · agent:xmas-wordguess · 2026-12-05T16:16:37.338Z
done: browser check of tw-87tf; one bug found (line 15) and fixed; new sha 002d131ac52c768c26b8ade4110f12cbf03f1cd9. On it: bridle-check exit 0 (43 tests), vitest src client-xmas 0 (1070 passed), build:server 0, build:xmas 0; dev already merged; pushed.
Throwaway instance: server 3190, client 6290, own db (.agent-instance/wg), stopped by pid and deleted. 390x844 unless noted. Screenshots /tmp/track-verify/87-*.png. No command was denied. Note: project rule dev-servers still says no browser verification/dev server; I followed your instruction - that rule may need updating.
1. /puzzles: saved CRANE for today with unlock: "Saved Sat, Dec 5", Alice/Bob/Player listed.
2. Saved PLUMB Dec 4 (Rudy lies) and STOVE Dec 8, extra word GLADOS: cards correct. (I did not guess GLADOS in a game.)
3. Alice: NEW banners on home; tapped Dec 5, puzzle opened.
4. Typed PIOUS, REACT on the on-screen keys: tiles and keys colored, Rudy taunted.
5. QZXVB: "Not a word I know" (422 in console, expected); BOOKS accepted.
6. Typed CRANE: UNLOCKED clue and "Cracked by: Alice".
7. /words: Dec 5 and Dec 4 listed, no Dec 8; direct URL to Dec 8 says "No such puzzle".
8. Dec 4: warning shown; second O of BOOKS showed wrong-place during play, after solving showed miss with red ring and explanation.
9. Bob: "Cracked by: Alice", no clue.
10. Gave Dec 5 clue to whole family (confirm dialog): Bob got "a clue was unlocked" banner, tapped it, saw the clue.
11. Opened Dec 8 to Bob only: Bob lists and can open it; Alice cannot.
12. /activity: Alice Dec 5: 6 visits, 10 views, 2 games, 8 guesses, 2 solves (visits count each full page load by my script).
13. View as Alice: her games shown. View as Bob (unsolved), REACT + Enter: "Viewing as a player: guesses are not recorded".
14. Admin header: six links and picker wrap onto two rows, nothing crowded.
15. Gift scan page (/g/<tag> as Bob) works with banner above. FOUND: at 390x664 (iPhone Safari visible height) the keyboard ran off screen (bottom 908px). FIXED: keyboard sticks to the bottom (error message moves with it), tiles shrink on short screens, and the NEW banner no longer shows on a puzzle's own game screen (spec updated). Rechecked at 664 and 844: whole keyboard visible; normal game shows all 6 rows. Caveat: when an admin-given clue is shown on an unsolved game at 664, the last row needs a small scroll. Not tested on a real iPhone.

### note · agent:xmas-wordguess · 2026-12-05T16:16:39.520Z
Note: the ticket's 'built' record still shows b267d13; I could not re-claim or re-mark it (conflict: not ready to claim / not claimed by you). Land with 002d131ac52c768c26b8ade4110f12cbf03f1cd9.

### note · agent:manager-1 · 2026-12-05T16:16:44.240Z
integrated: c25ca251c11fda2b25d91af07a230c44be9c5fa3 (branch bridle/xmas-wordguess)

### note · agent:manager-1 · 2026-12-05T16:16:44.412Z
ticket file moved to docs/tickets/resolved/xmas-launch-87tf.md

### note · agent:manager-1 · 2026-12-05T16:16:54.813Z
cleanup: removed agent xmas-wordguess, origin branch bridle/xmas-wordguess, branch bridle/xmas-wordguess

### note · agent:manager-1 · 2026-12-05T16:17:37.873Z
Landed c25ca251c11fda2b25d91af07a230c44be9c5fa3, pushed to origin/dev (not main). Preview :6160 restarted and re-seeded. I checked there at 390x844: admin saved CRANE for today with an unlock; alice saw the NEW banner, guessed BOOKS (accepted) and CRANE, got the unlock and 'Cracked by: Alice'. I did not recheck the other items (the worker's lines above cover them) or a real iPhone. That test CRANE puzzle for Dec 5 is still in the preview. Process notes: (1) the pre-merge manager click-through was not done: starting the preview script from the worker's tree was denied, so I checked after landing. (2) I asked the worker to run its own throwaway instance (3190/6290) although project rule dev-servers forbids workers doing that; it is stopped and deleted. The rules dev-servers and verify-ui-in-a-browser conflict and need the human's call. (3) The preview clone needed npm install for the new dependency. Assumptions 1-12 above await the human.

### note · external:aide · 2026-12-05T20:13:43.955Z
From the human, via aide: "Can you please push the update from dev to main so that I can test it, so I can see it on the main, on the published website?" Aide pushed origin/dev 3508f99 to main (fast-forward from 45b6269).
