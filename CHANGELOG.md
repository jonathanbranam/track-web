# Changelog

## Unreleased

### Added

- tw-y4ry: Xmas: Xmas morning has "Opened it" on the turn now (a whole set in one tap), a field that marks any box ID opened as its fourth character is typed, and the last 8 marks each with Undo. Client only, no migration.
- tw-p24v: Xmas: in "How well do you know" the player a question is about can write their own answer (up to 40 characters); it takes the place of one of the choices at random. The TV and the other phones get the choices only once they have chosen, and all answers are in lowercase. Not on questions for everybody. A running game goes on. No migration.
- tw-ypka: Xmas: in Present opening the server suggests whose turn it is and what to open, going round so that everyone finishes together. The Terminal's "Next up" is now "Bob's turn" with six rows, sets grouped by a bar; each phone's home page shows its player's own next presents; Xmas morning shows the turns and sets the turn order. Only a suggestion. No migration (kept in the settings document).
- tw-7heg: Xmas: in Present opening the home page has a "Games and clues" button, and the games, clues, leaderboard, calendar and Decoder work as with the games on. Pre-launch is as before. No migration.
- tw-9gpd: Xmas: in Present opening the Terminal takes turns between presents left (per person, with a progress bar), next up in the opening order, open-together sets and the last six opened, with Pause, Previous, Next and the arrow keys. "Gifts registered" is no longer shown then. No migration.
- tw-rmtc: Xmas: a present whose open-together set is for two or more people has "Begin opening together": the TV shows who needs which gift, everyone gets a banner and presses "I'm ready" on their phone, the TV counts down from 5 and says OPEN!, and the set is marked opened. Start anyway and Cancel each ask first. Held in memory, no migration.
- tw-abpx: Xmas: in Present opening the home page has a button per person, with their count, to see other people's presents to open (for sorting under the tree). No migration.
- tw-d7tt: Xmas: an opened present's page has a "Mark unopened" button, asked before it does anything, to put back a present marked opened by mistake. No migration.
- tw-tfqe: Xmas: the player's present list shows the opening order (numbered, chains grouped first) and open-together counts by name, and a listed present's page has Prev and Next.
- Xmas finale Remote (tw-28zn): every hint of an open puzzle is listed as sent or not sent, any one can be sent, and you can type your own. Phones, TV and Log show the sent ones in the order sent. No migration; a Remote page already open needs a reload.
- Xmas finale (tw-5696): `scripts/xmas-finale/presents.ts` sets up the presents at the end from a file kept out of the repo (a story puzzle, a gift clue with its owner's text for each, `marksPuzzle` on "Memory modules"); a dry run unless `--write`. No server or client change.

### Changed

- tw-34y2: Xmas: the Terminal's Pause now holds for 15 minutes, not 5.
- tw-zut3: Xmas finale: a game just for fun (`counts: false`, any kind but a message or the game that restores the system) has the TV and phones to itself: no restore bar, systems, closing message, presents, log, service panel, "On the TV" or code box, and none of it is sent. The TV has no header and larger lettering; the banner says "A game is on! Tap to play." Finale progress is untouched and games that count are as before. No migration; a phone left open on `/play` from before the update needs a reload.
- Xmas finale Remote (tw-au6q): the Test mode button says "Show the display screen and solve SELF-TEST" (or "Show the display screen" once SELF-TEST is solved), instead of "Start the test". Words only; no player text or behaviour change.
- Docs (tw-stre): `llm-context.md` covers the solved-puzzle presents (tw-jkkz) and the typed box code for an untagged present (tw-zrfr).
- Xmas finale (tw-hngf): DISPLAY's answer is STAR (was SEEN) with its new clue and hints, MECHANICAL's answer is 592 (was 257) with its new clue and hints, and `scripts/xmas-finale/tv-pattern.svg` is the new test pattern picture. Preview only; the box ID STAR waits for production. No migration.
- Xmas finale (tw-xdz6): the memory step also has two wrong modules (MANNERS, HUMOR; the `decoys` setting), a wrong scan like any other with Rudy's own line on the TV, and no sign of them to the TV or phones otherwise; SCORE replaces NOSE, with new memory texts and vault code; `scripts/xmas-finale/load.ts` takes eight tags.
- Xmas finale (tw-xhq9): Rudy's first message and SELF-TEST's order, clue and hints are the settled ones; `scripts/xmas-finale/load.ts --replace` also replaces changed pictures and repair animations, refusing once any finale game was played. No migration.

- Xmas finale (tw-vjvj): after the playthrough. SOUND's answer is STILL ALIVE and its wave and speakers move; repaired systems send a green dot round their box into the machine; WIRING's gates close, break and close again; a wrong self-test gets a line from Rudy and a solved one's page is the test pattern; MEMORY has a TV page and its modules say what they are when scanned early; a solved step starts the next one by itself; the TV never shows 100% over a FAULT, and Start everything over turns off a restore the finale turned on. No migration.
- Xmas finale (tw-y4cv): during "Repair the GIFTNET" a phone shows the machine or one system at a time, with a "Show on the TV" switch; a player who shows one holds the TV for 30 seconds (a bar on the TV), then others may take it; while a repair plays, answers and self-tests are refused. No migration.
- Xmas finale (tw-xbph): every system, MEMORY too, is a FAULT from the start and the seven repairs are all open at once; the memory step is played on the pinball machine with large modules, the whole machine is shown fixed before the ending, and a setting on the last game marks a story puzzle so each player's phone shows their own present. No migration.

### Fixed

- Scheduled backup (tw-mbdx): it now commits and pushes only when `exports/` is the top of its own git repository; otherwise the run fails with a message saying so and the history lists no git commits. Before, on a development server or the preview it could push the track-web branch. Production is unchanged.
- Deploy (tw-948s): `npm run build:server` no longer runs out of memory on the production server. It now only emits JavaScript (`tsconfig.build.json`), without type checking or loading type files, and without tests or scripts; types are checked before merge by `scripts/bridle-check.sh`.
- `scripts/bridle-check.sh` type-checks (tw-s9dx): `tsc` on the server and scripts and on each checked client app, so a type error that would fail the production build no longer lands green.
- Xmas finale (tw-rfw7): a self-test result makes way when something else is solved, so story screens no longer play late; the phone's wait message is by Run test; the TV's memory step no longer cuts off letters; MEMORY drops "Can only be repaired when everything else is." once it can be; after the ending the phones show only the closing words and the present and cannot take the TV, and the ending does not replay after a picture. No migration.
- Xmas (tw-zrfr): a typed box code now registers a present that has no tag, as opening a tag does, for players with Typing codes on. A retired present's box code now gets the unknown answer even if it has a tag. No migration.
- Xmas (tw-jkkz): solving a story puzzle unlocks the player's present without registering the box, and goes straight to a congratulations page showing its box ID, paper, size and an "I've opened it" button. Presents already marked opened stay opened. No migration.

### Changed

- Xmas finale TV (tw-u23h): the pinball machine is now a map. Each box has only the symbol, name and FAULT/OK/NOT OPEN, a line at the top says to use your phone, and broken parts move at random and never show a puzzle's real reading (also not on the played self-test, which uses the same drawing). No migration.
- Xmas finale (tw-jm9q): the TV stays on the pinball machine, and the phones and the Remote pick what it shows with one "On the TV" control; no system's page comes up by itself, and the 20-second hold is gone. A pick waits for a repair animation or story screen and is refused during a self-test; a repaired system's page is its animation's last frame. No migration or new route.
- Xmas finale (tw-ukdb): while the finale is on, players' phones show none of the other banners (presents, answers waiting, clues, games), only the finale's, and none at all on `/play`. No migration.
- Xmas finale (tw-dta9): the self-test is played out on the TV. The entered presses play on the pinball machine, then NO RESPONSE, or everything lights and the self-test and test pattern follow; the phone waits for the TV. The machine is also held for 20 seconds at the start of the step and after each solve before a lone open system's page comes up. No migration or new route.
- Xmas finale TV (tw-dta9): "Repair the GIFTNET" is now the pinball machine, with a card and a line for each system, FAULT/OK/NOT OPEN, and parts that change as they are repaired; lamps stay dark until LAMPS is open. No migration or new route.
- Xmas (tw-g2uu): every typed step that takes an answer now has its own banner box until it is solved, as ordered puzzles do, with a count for more than one. The new-clue box counts clues only. No migration.

### Added

- Xmas finale (tw-dta9): `scripts/xmas-finale/load.ts` loads a picture and a repair animation for every puzzle from `tv-<system>.svg` and `tv-<system>-fixed.svg` beside it (SOUND, WIRING, SELF-TEST, DISPLAY and MECHANICAL added), on any server, and reports a missing one; it no longer makes stand-ins. The MEMORY game's TV screen shows the machine's six modules, going dark as scanned. No migration, no new route.
- Xmas TV (tw-92ma): a faint (i) beside the board's previous, pause and next buttons opens a debug popup with the reported resolution, version and browser. A press outside closes it. No migration.
- Xmas finale (tw-k483): solving POWER or LAMPS plays a 20-second repair animation on the TV, then the story screen; the next picture waits for both, and the Remote can skip it. The new score display and lamp board pictures are committed beside the load script, which loads the animations; the WIRING clue lost its second sentence. No migration.
- Xmas (tw-e6rp): a typed step can wait for a daily game (password, Connections, Snowflake), not only a story puzzle. Migration 0088 adds delete triggers only; no data changes.
- Xmas TV (tw-uxhp): a thin bar along the bottom of the everyday board fills until the next screen; none while paused. No migration.
- Xmas TV (tw-hbmf): two more screens on the GIFTNET Terminal. "Today's best" shows each daily game's first solver and best solve (with hints and retries); "First to solve" shows who solved each story puzzle first, when, and after how many wrong tries. Ties for Best are broken by Easier mode hints. No migration.
- Xmas: `scripts/xmas-finale/load.ts --production` lets the human load the finale on production: a dry run unless `--write`, the six written clue tags by `--tags`, the two real pictures committed beside it and never a stand-in (docs/xmas/finale-placeholder.md).
- Xmas finale (tw-22m3): story screens on the TV when a system is repaired (what it gave, then Rudy's reply), a line from Rudy as each memory module comes out, and a log on the phones of everything shown so far. While a game is on, the TV's systems list shows just name and OK. The load script compiles again with the production build. No migration.
- Xmas finale (tw-6a6f): a script loads the draft 1 story with placeholder answers, stand-in pictures and six memory test tags, to play through on the preview, and updates it on a re-run (docs/xmas/finale-placeholder.md).
- Xmas finale (tw-6a6f): a test mode can solve a puzzle of its step (`solves`): the service panel comes with that puzzle, and the first run solves it (docs/xmas/finale-test-mode.md). No migration.
- Xmas finale (tw-hpsd): test mode. A service panel on the family's phones; the right button sequence makes the TV run a self-test and show a result (picture or words) for a set time, as often as they like. Set up in a puzzle step's settings. No migration.
- Xmas finale (tw-hpsd): a picture comes up on the TV by itself only when its puzzle is the only one open, and any family player can put a reached picture on the TV, or go back to the systems, from their phone.

### Fixed

- Xmas TV (tw-zwhs): "Puzzles unlocked" heads each column with the number alone, larger, so six puzzles fit; a screen reader still hears "Puzzle 1". No migration.
- Xmas finale (tw-e3nx): while a message is on, the Remote shows one large "Next" button ("Done" if no game is left to play) instead of "Finish (solved)", "End early" and "End and go to the next"; "End early" is small. Other games are unchanged. No migration.
- Xmas finale (tw-577d): the TV shows the system boxes four to a row with name and state on one line, a signature (-RUDY, -ELF) gets its own line, MEMORY is NOT OPEN until its game is played, a puzzle not open yet reads NOT OPEN on its card (not FAULT), and two messages are retitled "Rudy is in charge now" and "Message from ELF". No migration.
- Xmas admin (tw-9zcm): scanning a clue tag now says which tag it was (label, player-facing name and ID) at the top of its Tag puzzles form, and highlights it. Nothing changes for players. No migration.

- Xmas (tw-4uua): every wrong answer now starts a wait, to stop spamming: 15 s, then 30 s, starting over after 2 idle minutes (a repeated answer counts too); Easier mode waits a flat 5 s. Typed steps, orders and the finale puzzle step share one rule and countdown. No migration.
- Xmas (tw-cz2v): an opened present now counts as registered by every family member instead of dropping out of the counts, so no number goes down. My gifts keeps the ones you scanned, marked "Opened", with a line for the other opened presents. Who registered a present first still goes by real scans. No migration.
- Xmas (tw-y5ec): when ELF's Decoder unlocks, the game just solved says "You repaired my Decoder!" with a button to it, and Home gets an "ELF's Decoder" button; its text no longer mentions cards. It goes away for a player once they solve the story puzzle that uses it. No migration.

### Added

- Xmas finale (tw-5jzg): a puzzle of a puzzle step can have a picture (PNG or SVG, set through the admin API) that the TV shows alone at an exact size; the Remote can bring back any picture already reached (docs/xmas/finale-pictures.md). Also fixes the ELF line crowding the systems list on a 720p TV. No migration.
- Xmas finale (tw-7j5b): a list of the pinball machine's systems on the TV and on `/play`, each FAULT until its puzzle or game is solved, then OK with what it gave; a puzzle can wait on others (a phone says it isn't open yet and nothing is used up); SYSTEM RESTORE % counts systems; a closing message (the trunk code) shows once the system is restored. All in game settings (`docs/xmas/finale-systems.md`). No migration.
- Xmas (tw-xge8): the admin can set a present's box ID, on the New gift and Edit forms and over the API (`boxId`): 4 characters from the box ID alphabet, never one already in use, with a warning (`allowSimilar`) for one easy to misread as another. No migration.
- Xmas (tw-wzg6): the admin can make gift tags and clue tags with their own IDs (2 to 20 letters, digits and dashes, case ignored), on the Tags and Tag puzzles pages ("Or type your own IDs") and over the API (`ids`); a taken or repeated ID makes none.
- Xmas (tw-r37c): the home page and the other pages with the "new" banners point to an ordered puzzle you have begun and not solved ("Keep finding them" or "Put them in order", with how many you have found). No migration.
- Xmas Snowflake (tw-vn9r): a second hint, "Show a word's centre letters", shows the pattern of one hidden bonus word per press (shortest first, e.g. `_ _ S _ S`); and on Snowflakes dated 2026-12-21 or later each hint costs 5 points, shown on the buttons and as "Score 41 (hints -15)" (never below 0). Earlier Snowflakes, solves, leaderboards and Easier mode hints are unchanged. Migration 0087 (one new table).
- Xmas (tw-zjq5): the admin can see every answer players typed on the puzzle steps (Answers, linked from each step's card on Clues; newest first, right or wrong, filter by step and player), and each player sees their own earlier answers under the question box, also after the solve. No migration.
- Xmas (tw-3yd2): Easier mode hints. Each daily password, Connections grid and Snowflake has an ordered list of hints (admin API and a Hints box in each editor); an Easier mode player presses Hint to open the next, with all opened ones listed at the bottom, kept on the server. Nobody else sees anything new. Migration 0086 (two new tables).
- Xmas (tw-nfe7): a present's clue can wait until every family player has solved a story puzzle ("Wait until every player has solved it" on Clues). The clue tag's page shows "Clue pending" with who has and has not, then the clue and its box ID; the new-clue banner also checks when a player comes back to the site. Migration 0085 (one additive column).
- Xmas finale (tw-epnt): every game but a message and roll call starts with a getting-ready screen that waits for each player to press "I'm ready"; the Remote shows who is missing and has "Start now". Nothing of the game is shown, taken or timed until then. No migration.
- Xmas finale quiz: put-in-order questions, with partial points; a quiz may mix them with choice questions (tw-cqju).
- Xmas finale (tw-gwfk, tw-xaem): "SYSTEM RESTORE n%" on the TV and phones, with ELF's and Rudy's lines in four bands, a finale screen between games, and a 20 second ending. Games count towards it unless `counts: false`. While the finale is on the TV no longer falls back to the status board (only when the Remote asks, marked "THE FINALE IS ON"), and a game ended early stays on the TV as "Game over" with the scores so far. Also: removing an answered puzzle from a puzzle step no longer breaks its screens. No migration.
- Xmas (tw-xpvp): the Decoder. A player who has solved all three of the Dec 21 games gets a link on Clues and puzzles to a camera screen that draws each printed card's letter over it; the letters stay on the server.
- Xmas finale (tw-y53p): a `puzzle` step for things done in the room: one or more puzzles, each under a Christmas symbol, solved by a code typed on a phone, a scan or the Remote's button, with hints. No migration.
- Xmas (tw-pwva): a present's clue can wait for a story puzzle (`opensAfter`); until a player solves it their scan shows no clue, and a box scanned earlier gives its message on solving. A player with no text on a per-player present clue now sees nothing instead of "[Clue to come]", and `requiresId` on a present clue is refused.
- Xmas: the player home page shows a second bar, "Your progress", under the family's: how many gifts you scanned yourself (tw-zcwu).
- Xmas (tw-cz39): a tag puzzle can be `ordered`: players scan every tag, then drag them (or use up and down buttons) into order, with Rudy's taunt and a growing wait for a wrong order. Set up through the tag puzzle admin API (`ordered`, a `name` per tag); migration 0084.
- Xmas: Rudy's takeover (stage 3) now changes the whole site: a one-time takeover scene (also on the TV), dark red colors with Rudy's eye in the header, and Rudy's lines on the home, Clues and puzzles and day pages (tw-xjg4)
- Xmas GIFTNET Terminal: several screens can be connected at once, listed on System with when each was last seen and its own Disconnect; a screen with no pass shows a code to type on System ("Connect a screen"), so no password is typed on a TV. The TV connected now stays connected; migration 0083 (tw-z5gh).
- Xmas GIFTNET Terminal: a screen of story puzzles unlocked and who has solved each (numbers only), previous, pause and next buttons and arrow keys, clue texts shown whole, and rows that fill their boxes. The daily games box now says "Daily games solved today" (tw-twq8).
- Admin (tw-sny4): the API Tokens page can create a read-only token (a "Read-only" checkbox), and marks read-only tokens in the list.
- Xmas (tw-kcpy): a wait after wrong answers to a puzzle's typed question (15s, 30s, 30s, then 1 minute, from the 3rd wrong one; starts over 5 minutes after the last answer), with a countdown on the page. None in Easier mode.
- Xmas: Clues and puzzles shows "Puzzle N unlocked" for a story puzzle that is ready to solve, with who else has solved it; the admin sets when each one opens (tw-hkn3).
- Xmas (tw-bh3b): a typed question can be shown before it takes answers (`answerFrom` on the clue API and the Clues screen); until then players see when they can answer, and an answer is refused without counting. Migration 0081.
- Read-only API keys (tw-w4aj): a key made with `tokens:create --read-only` (or `readOnly: true` on `POST /api/auth/tokens`) may only GET and HEAD; anything else is 403. Existing keys are unchanged; migration 0080.
- Admin (tw-sxay): the Backups page shows the most recent scheduled run (changes, no changes or failed) and the 5 most recent scheduled backups, in US Eastern. New `GET /api/admin/backups/scheduled`; runs are recorded in `exports/scheduled-runs.json`.
- Xmas, development only: the fake today takes a time of day (`time` on `PUT /api/xmas/admin/dev/today`, a field on System), the clock runs on from it, and what players do is stamped at the fake time. Production is unchanged (tw-hvpu).
- Xmas (tw-2ese): a per-player System setting adds a "Type a code" box for someone without a phone, and `/clue` is an "Enter Clue ID" page (migration 0078).
- Xmas: a typed question can have several right answers (`answers` on the clue API, one per line on the Clues screen); any solves it and solvers are shown only the first. The single `answer` still works.
- Xmas: a typed question, or a tag puzzle, can open after a story puzzle: each player gets it once they have solved that puzzle, however it was solved. `opensAfter: { type: "mystery", id }` on the admin clue and tag puzzle routes, and a select on the Clues screen; migration 0077 (tw-9hyp).
- Xmas, development only: `POST /api/xmas/admin/dev/solve` marks a password, Connections grid, Snowflake, tag puzzle or hunt step solved for a family member, as their own solve would; the development reset undoes it. Production is unchanged (tw-fm5c).
- Xmas story puzzles: each player's solves are recorded with their time, and a solved puzzle gets its own page holding its clues, which leave My clues. New screen Story puzzles, API `/api/xmas/admin/mysteries` and `GET /api/xmas/solved/:id`; migration 0075 makes "How to register gifts", solved by a first present scan (tw-dgjz).
- Xmas finale: First to scan, a game of one or more rounds where a clue shows on the TV and phones and the first player to scan what it points to wins a point. The Remote starts each round, shows hints and can skip a round. New `POST /api/xmas/admin/finale/games/:id/hint` and `/skip-round` (tw-ub5a).
- Xmas finale: Scan together, a game where everyone scans one gift or clue tag within a time limit that the first scan starts, with each name lighting up and a countdown on the TV and phones. The Remote can change the limit, mark or excuse a player. New `POST /api/xmas/admin/finale/games/:id/excuse` and `/time-limit`; `/mark` also takes `{ userId }` (tw-pfvj).
- Xmas finale: Scan in order, a game where the family opens a set of gift or clue tags in the right order, with a row of lights on the TV and phones and a "Mark the next item done" button on the Remote. New `POST /api/xmas/play/scan` and `POST /api/xmas/admin/finale/games/:id/mark` (tw-uxsn).
- Xmas finale: the quiz and How well do you know can be played, on the TV and phones. Rounds end when everyone has answered or time is up; the Remote can end a round, add 30 seconds and move on; a leaderboard ends the game. New `POST /api/xmas/admin/finale/games/:id/add-time`; migration 0074 (tw-h9mc).
- Xmas tag puzzles can "Open after" another puzzle: each player must first solve a password, Connections grid, Snowflake, hunt clue or other tag puzzle, and until then its tags answer as before the launch time. Migration 0073 (tw-26ut).
- Xmas clue tags at `/c/<id>` and tag puzzles (screen Tag puzzles, API `/api/xmas/admin/tag-puzzles` and `/clue-tags`): a launch time and a message for each tag; a right one gives the player a clue, a wrong one gets a line from Rudy and is never a find. Write tags writes clue tags too. New place clues use these; the admin screens no longer put a gift tag on a place clue. Migration 0072 (tw-95wa).
- Xmas finale, screens and play: the admin's Remote (`/remote`), the family's `/play` page with a banner while the finale is on, TV views (finale begun, the game on screen, the board when asked), and playable Message and Roll call. Nothing of it shows while the switch is off. New `GET|POST /api/xmas/play`; migration 0071 (tw-cr6w).
- Xmas finale, server side: an admin API under `/api/xmas/admin/finale` to build an ordered list of games (message, roll call, quiz, how well do you know), a finale switch that is off by default, and the Remote's actions (start, next, start over, finish, end early, skip, status board, start everything over). No screens or playing yet. Migration 0070 (tw-34ny).
- Xmas GIFTNET Terminal, first version: a family status board for the TV at `/terminal` (days finished, leaderboard, today's solvers, gifts, clues, a line from Rudy or ELF). "Use this browser as the GIFTNET Terminal" on System gives that browser a display-only pass and signs it out; System can disconnect it or preview the board. New `GET /api/xmas/terminal` and `/api/xmas/admin/terminal` routes; migration 0069 (tw-qsrb).
- Xmas: a "Restore the system" switch on System, with a confirm both ways (`PUT /api/xmas/admin/restored`). The system is no longer restored by date: the stage 4 date is gone, and migration 0068 drops a saved one (tw-pcv8).
- Xmas Snowflake: the admin's words are now bonus words (5 extra points each, all needed to solve), some of which may be marked as clue words; other words are just accepted. Saved puzzles keep their words as clue words. The admin API gains `clues`, and `bonusCount` is now `regularCount`. Migration 0067 (tw-sjwj).
- Xmas Snowflake: a puzzle may have no clue words; it is then solved by reaching a points goal (admin-set, the form offers 50). (tw-2hj2)
- Xmas Snowflake, part 2: a score, a leaderboard, cosmetic glitches, Rudy rearranging the letters when a player is idle (never in easier mode), and it now appears on the advent calendar, in the NEW banner, activity counts, overall completion, the clue list and end-of-season sharing. Migration 0065 (seen marks) (tw-bmwa).
- Xmas Snowflake: a Spelling Bee style daily game with hidden clue words, a length hint, an unlock on solving, and an admin screen and API (`/api/xmas/admin/snowflakes`) with Try it; Rudy's taunts document gains an optional `snowflake` part. Migration 0064 adds three tables (tw-kcqy).
- Xmas easier mode: the admin can make the games easier for a family member (System screen, or `PUT /api/xmas/admin/easier/:userId`); Rudy then never shuffles their Connections board on his own. Migration 0063 adds an empty table (tw-upws).
- Xmas: Rudy's taunts in Word Guess (a set of lines per number of guesses used) and Connections can be read and replaced with `GET|PUT /api/xmas/admin/taunts`; nothing changes until new lines are loaded. Migration 0062 adds an empty table (tw-bwwd).
- Xmas daily password: a player who has used all their guesses gets a "Try again" button for a fresh board, also on games failed before this shipped. A solve after a failed try unlocks the clue but earns no first or fewest on the leaderboard (tw-7bug).
- Xmas clue list: `/hunt` lists every clue a player has received (passwords, Connections, gifts, hidden clues, steps, time unlocks) with answers for what they solved, puzzles waiting for an answer first; the admin can mark any clue used (family-wide, undoable), which moves it to a Used clues section. The home card is now "My clues (N)" with a NEW badge, and the leaderboards moved to `/leaderboard`. Migration 0061 (tw-56mm).
- Xmas leaderboards for the Daily Word (`/words`) and Connections (`/connections`): per player, puzzles solved of those released, first solves and fewest mistakes; the hunt page adds each player's overall percent of games solved and gifts registered (`GET /api/xmas/boards`) (tw-zwnv).
- Xmas development-only fake today: on System, or with `GET|PUT|DELETE /api/xmas/admin/dev/today`, the admin can preview any date, with a banner on every screen while set; production ignores it. Migration 0060 adds an empty table (tw-u5xq).
- Xmas advent calendar on the player home page while the games are on: the days to Christmas, showing which are locked, empty, not started, started or complete, each day with something opening a page of its Daily Word, Connections and time unlocks. The admin sets the first day on System; migration 0059 (tw-er4b).
- Xmas early unlock: the admin can unlock one present before Christmas (its recipient gets a "You have an unlocked present" banner, sees it in their list and can open it, in any phase) or mark it opened, and can give a present to Everyone. A warning about a still-locked present says only "another present" (tw-pw8m).
- Xmas present opening: each player's home lists their own unopened presents (paper, box ID, size), everyone sees "N presents remaining to open" (polled every few seconds), gifts on My gifts open their present page, and the admin has an Opening screen with counts and next-in-order per person, dogs included. A present "to open" is wrapped or under the tree, not opened or retired (tw-kesc).
- Xmas present opening: a third phase on System ("Present opening", switched by hand) where a scan or typed box ID shows the present's recipient, paper, size and box ID with an Open button, warns (without blocking) of presents to open first or together, and can mark a whole set opened. Players see these details in this phase only; the dev reset also clears "opened" marks (tw-cxmj).
- Xmas admin: each gift has a box size (S, M, L) and an optional "Open after" gift, on the gift page and gift form; loops are refused, and an opened gift shows when and by whom with Undo. No player screens yet (tw-v6xw).
- Xmas admin Gifts list: a "Not under the tree" choice in the status filter shows every gift not yet under the tree, kept in the URL like the other filters (tw-hf9e).
- Xmas admin: link gifts that must be opened together (one set per group; "Open together with" on the gift page, a "Linked" mark in the Gifts list, `openWith` in the admin gift API). Nothing changes for players (tw-5p33).
- Xmas Connections: the admin can mark one word of a grid as a broken tile; it shows TILE LOST for the whole game, can still be picked, and its word is never sent to players until its group is found (tw-4ddp).
- Xmas Connections: Rudy shuffles an idle grid himself now and then; taps are ignored while tiles move and just after, so none lands on the wrong tile; the static tile says TAP TO REPAIR (tw-a9ea).
- Xmas admin: a "Try it" button on each Word Guess word and Connections grid plays the real game as a trial (any date, either phase); nothing is saved and the puzzle stays editable (tw-2cb6).
- Xmas development-only reset API: `POST /api/xmas/admin/dev/reset` clears a player's or the family's scans, puzzle guesses, clues, unlocks and visits (optionally one gift, word, grid or clue) so puzzles can be replayed; never content. Open only when `NODE_ENV=development`, which `scripts/preview.sh` and `npm run dev` now set (tw-9dg2).
- Xmas gift admin API: an API token of user 1 now works on `/api/xmas/admin/*` (other admin routes stay cookie-only), with a "Gift management API" section in `llm-context.md` for the notes aide (tw-3gsy).
- Xmas wrapping papers: the nine canonical papers (mario santa, pastel trees, ...) are always offered with the papers on gifts; all paper names are stored lowercase, and migration 0053 lowercases existing ones (tw-cje9).
- Xmas admin Gifts list: forgiving search (typos, "one punch"/"one-punch"/"onepunch", multi-word across fields incl. tag location, ranked results, box/tag ID jump), Enter opens the first match, clear button and "N of M" count, and the search and person filter are kept in the URL across Back (tw-dgth).

### Changed

- Xmas finale playtest, batch 2: puzzles go by their system's name everywhere (icon beside it); the phones' "Which puzzle?" offers only open ones, as buttons; the TV's repair screen is eight cards (MEMORY the eighth) with no strip under them and only the first sentence of what a repair gave; new story texts (POWER is 374) and pictures, with one for LAMPS (tw-h7bm).
- Xmas (tw-yzsh): a present's clue leaves Open clues, and is no longer NEW, once the present is marked opened; it stays on the solved page of the puzzle it opens after (else under Used clues), and clearing opened brings it back. No migration.
- Xmas admin ribbon (tw-rc7z): on a phone both rows use smaller text and tighter padding and wrap onto a second line instead of scrolling sideways; "Daily games" is now "Games" and "Christmas morning" is "Xmas morning". No migration.
- Xmas admin (tw-dzw5): the admin screens have a ribbon of six groups (Presents, Daily games, Hunt, Players, Finale, Settings) with each group's pages under it, clearer page names (Passwords, Puzzles, Clue tags, Typed answers, ...), System split into Settings pages (Game, Look, Story) with Easier mode and Typing codes moved to Players and the TV Terminal to Finale, and every add/edit form starts collapsed behind a button. Old addresses still work; no server change.
- Xmas (tw-9cye): scanning a gift whose clue is open to you shows the clue on the scan page, in place of the GIFTNET card, and marks that one clue seen.
- Xmas (tw-5ppk): player and admin pages no longer check for a new release or game day on a timer, only on opening, on a page change and on being shown again; the GIFTNET Terminal checks every 5 minutes instead of every minute.
- Xmas: the "Rudy may lie" warning on the password page is on its own line, bold, red and underlined (tw-pd77).
- Xmas: "Try again" on a lost password and a lost Connections looks like a button: red, bright border, bold, centered, with a pressed state (tw-ebmj).
- Xmas: the NEW banners are grouped into at most one box for today's unopened games and one for new clues; the home page's game buttons turn red with the count of unfinished games, and say "All done" otherwise. The Connections and Snowflake lists gain `today` (tw-bjud).
- Xmas: `/hunt` is now "Clues and puzzles", with Needs your answer, Open clues and Solved puzzles sections (`/solved` goes there), plainer words for where each clue came from, an optional player-facing "came from" text on each clue tag (migration `0076_xmas_puzzle_tag_from`), and separate progress and "Clues and puzzles" boxes on the home page.
- Xmas: a new day starts at 6 AM Eastern instead of midnight, for puzzles, the calendar, sharing, system stages (was 4 AM) and the one-scan-per-day rule (was 4 AM). The admin words API gains `today`. The time app is unchanged (tw-5xgs).
- Xmas hunt page wording: the leaderboard column says "Gifts registered" and the progress bar "N of M gifts registered" (was "under the tree registered"); counts unchanged (tw-gx4b).
- Xmas player wording: presents say "registered" (My gifts, the hunt leaderboard and progress bar, the scan result page, the logged-out page, the broken-system page's "Gift registry" panel) instead of scan/scanned/found/tag/NFC; place clues keep "found". The progress bar's "The puzzle starts at N%" sentence is gone (tw-bb6h).

### Internal

- Check (tw-tbb9): `scripts/bridle-check.sh` caps its vitest runs at 8 forks by default (`BRIDLE_VITEST_FORKS` overrides it, e.g. `1`), so a check run no longer takes the whole machine. Same tests, same count; the src run costs about 6 s more than uncapped.
- Tests (tw-ysr3): the talk precompute "never waits on real time" tests (talk-apparatus and talk-rpg) check with fake timers that no timer is left pending, instead of a 50 ms wall-clock limit that flaked on a busy machine.
- Tests (tw-jvtv): annotate two item arrow functions in `xmasReset.test.ts` (`word_id`, `clue_id`) as returning `number`, fixing the TS7024 errors that made `npx tsc --noEmit -p .` fail. No behaviour change.
- Docs: docs/xmas/exit-the-game.md, how EXIT: The Game works and what the Xmas hunt borrows (tw-qrux).
- Every client's page title starts with "(dev)" on a Vite dev server (local dev and the preview), to tell its tabs from production's.
- Preview data guard: `scripts/preview.sh seed` always refuses, `seed:xmas` refuses the preview database by any path, and the `dev-servers` rule forbids wiping or restoring over it without the human's confirmation (tw-ebhh).
- Fixed a flaky xmasGame test: it searched response JSON for random 4-character gift IDs, which sometimes matched ordinary words; it now compares whole values (tw-vs6v).
- Check: `scripts/bridle-check.sh` now runs the server tests (`npx vitest run src`) on every check, before the client steps, so a red server test fails the check (tw-94sf).

### Fixed

- Xmas (tw-3e4p): the development reset now clears opened Easier mode hints too (`words`, `connections`, `snowflakes`), and Christmas-site text uses American spelling ("center", "canceled"). No migration.
- Xmas (tw-pjbs): a present marked opened no longer counts in Family progress, Your progress, the start share, the leaderboard or overall completion, and drops off My gifts (hidden, scans kept); un-marking it brings it back. No migration.
- Xmas admin (tw-37f4): date, time and date-time fields on the admin pages get `min-w-0 max-w-full box-border appearance-none` so they stay inside their box on a phone (the Fake today card on Settings > Game ran past its edge on iPhone Safari). Players' screens are unchanged.
- Xmas finale TV: no ELF or Rudy reaction line under a solved game once the system is restored (tw-gwfk).
- Xmas: "Type a code" takes the box code written on a present, for players with Typing codes on, and opens that present's page (tw-3ba4).
- Xmas (tw-dsq5): an open page reloads itself after a release or a new game day when nothing would be interrupted, else shows "New version, tap to refresh"; the Terminal reloads by itself outside finale games, the admin only gets the bar. New `GET /api/xmas/day`; Caddy sends `Cache-Control: no-cache` for the entry page. Pages already open when this ships need one reload by hand.
- Xmas GIFTNET Terminal: a clue's text leaves the Clues panel once every family member has solved every story puzzle it is linked to, and older clues move up (tw-q2d4).
- Xmas GIFTNET Terminal: the header's days-until-Christmas count was drawn at the size of the finale's Scan together timer, crushing the screen below it.
- Xmas: the advent calendar ticks a day only when its password and Connections are solved; a lost one stays in progress until solved on a retry, so an earlier tick may go (tw-y5ge).
- Xmas (tw-nd2c): for a player in Easier mode, Rudy also never lies in the password game.
- Xmas: a lost password or Connections grid counts as unfinished on the home page's game buttons, since it can be tried again (tw-6u7p).
- Xmas: every count of presents players see (progress bar and percent, puzzle start, leaderboard and family totals) now counts only gifts whose status is Under the tree, so the total matches the admin Gifts list; other scans are still recorded (tw-zy3s).
- Xmas Connections: players see grids by release day ("Sun, Dec 13", numbered "(1)", "(2)" when a day has two they can see), not "Grid {id}", on the list, the grid page, the NEW banner and the day page; the list is newest day first. The server computes the name in one place (tw-qtpt).
- Xmas: a way home from every screen. The "Xmas" title links to the home page, and every link to it (the puzzle pages, lists, hunt, day page, gift and present pages) is labelled "Home" (it was "My gifts" or "Calendar"); the word and connections pages keep their list links. Going home keeps View As (tw-pa74).
- Deploys no longer serve a half-built site: `scripts/build-deploy.sh` builds each client into a staging folder and swaps them into `dist` only after every build succeeds, and writes `version.json` at the end (tw-kcv7).
- `openapi.yaml` parses again: the `/api/xmas/admin/papers` summary is quoted, so `GET /api/openapi.json` answers 200 instead of 404; a new test parses the file and checks the route (tw-cuh9).
- Tests: the xmas scan-per-day test no longer fails once its hard-coded date is past; its dates are now far in the future (tw-ebhh).
- Xmas admin New gift page: one gift form with an optional Tag field (ID or link), checked before anything is created, so a typed tag is no longer dropped on Save (tw-fw2a).
- Tests: the xmas scan-per-day test no longer leaks future-dated scans into later tests, and the dev seed no longer has a same-day repeat scan that the one-scan-per-day rule drops (tw-tpq6, tw-9dcz).

### Changed

- Xmas admin: the gift "Tag location" field is gone, and migration 0058 drops its column; any value still stored is first added to that gift's notes (tw-6b2r).
- Xmas admin armed "Link this tag to this gift?" screen: shows the scanned tag's ID in monospace under the heading, above the box ID; the "Replaces tag" line is kept (tw-4krn).
- Xmas admin Gifts list: one New gift button opens a New gift page with Has a tag, No tag yet and Import JSON, instead of three inline controls (tw-ezdk).
- Xmas admin gift page and Gifts list: a tagged gift's Replace tag sits below the details, between Clue and Retire (untagged keeps Link a tag at the top); the list shows status as a colour pill; "Saved" sits beside Status and Paper and clears after 10 s; the Box ID "Look up" is removed (the search finds a box ID and Enter opens it) (tw-e7uu).
- Xmas admin Gifts list: Status and Show retired are kept in the URL (`status`, `retired=1`, omitted at default) like Person and search, so Back from a gift restores all four controls and reload keeps them (tw-xb9j).
- Xmas admin gift page: the Paper row is an instant-save drop-down like Status (Saving... / Saved, same error text), offering the papers in use plus "No paper" and the gift's current paper; new names are still typed in the Edit form, and a retired gift shows its paper as text (tw-7kx5).
- Xmas admin gift page: for a gift that isn't retired, Edit and the tag block (Scan tag now with the type-ID row, or the Replace tag toggle) now sit directly under the box ID, above the details, so both show on a 390x844 phone without scrolling; Clue in this present, Retire present and Delete keep their order below (tw-a4vf).
- Xmas: a gift scan is stored only if that player has no scan of that gift on the same project day (4 AM ET boundary), keeping the earliest, so admin scan history shows one line per player per day; a repeat scan still opens the gift (tw-9dcz).

### Added

- Xmas admin: link or replace a gift's tag by typing its ID (or pasting its /g/ link) beside "Scan tag now", and an admin-only "Tag location" field on each gift (new nullable column, migration 0052) (tw-tpq6).
- Xmas: a logged-out visitor who scans a gift now sees a themed "you've scanned a gift for GIFTNET, log in to track it" page with a Log in button, instead of going straight to the login form; after login they still return to the gift (tw-5h8n).

### Fixed

- Xmas Write tags: the refresh when you return to the page now retries quietly and keeps the current message (such as Copied); only if it still fails does it say "Couldn't reach the server. Tap Written again or reload." (tw-k7wf).

### Changed

- Xmas admin gift page: Edit is always the topmost button; the Replace tag block is collapsed behind one Replace tag button (closed by default); every clickable control in the app shows the pointer cursor (not-allowed when disabled) via one base CSS rule (tw-hba6).
- Xmas: the broken-system page glitches at a slower pace; Last error now reports whichever glitch just fired, and Tag registry is a block bar with a percentage that keeps trying to recover (tw-5vy5).
- Xmas: player-facing gift totals now read as gifts under the tree so far (the hunt progress bar, its start line, and the leaderboard column "Gifts under the tree scanned"); wording only, the math is unchanged (tw-2enp).
- Xmas: the admin JSON gift import now skips gifts whose name and recipient already exist (retired ones too) or repeat within the file, and says what it added and skipped (tw-y7av).
- All apps: email addresses now match ignoring case at login and invites, and for gmail.com/googlemail.com also ignoring dots and `+suffix`; one account per such address; migration `0051_users_email_unique_normalized`, which logs and skips itself if existing accounts collide (tw-4p73).
- Xmas: the player screens (login included) now have a color theme the admin picks on the System screen: CRT green and muted red (new default), Pure CRT green or Christmas (tw-u5pn).
- Xmas: as gift recipients, Jonathan shows as Dad and Tiffany as Mom; the broken-system page's flickering Recipient field also cycles an admin-editable list of extra themed names (System screen) (tw-dajm).

### Added

- Xmas: on My gifts each gift now shows its wrapping paper and opens the page a scan shows, without recording a new scan (tw-b24j).
- Xmas: game-state switch on the System screen (Pre-launch, the default, or Games on). Before launch players get only the broken-system page, their gifts and a family scan count; the server refuses the games, clues and place tags (tw-bsqn).
- Xmas: Connections mini game (`/connections`): 16 words, four groups, four mistakes then try again, on-theme glitches, unlocks shared and overridable like the other puzzles; admin screen `/groups`; migration `0050_xmas_connections` (tw-hkws).
- Xmas: game engine. Shared family progress, clue presents with per-player clues and dates, hidden place tags, typed steps and time unlocks, may-open-this-box notices, family-wide sharing from the 23rd after a delay, box-ID failsafe and a leaderboard (`/hunt`; admin `/clues`); migration `0049_xmas_game` (tw-3g92).
- Xmas: daily Word Guess (crack Rudy's password) for the family, with clue unlocks and admin override, an optional once-per-game lie, a "NEW" banner, admin Puzzles and Activity screens; new server dependency `an-array-of-english-words` 2.0.0; migration `0048_xmas_words` (tw-87tf). On a phone the game keyboard stays on screen.
- Xmas: a scanned gift now shows the player a broken gift tracking system (glitches that worsen through four stages by date, rogue AI lines; the same page whatever the gift), with an admin System screen for the names, stage dates and lines and a preview of each stage; migration `0047_xmas_settings` (tw-uxrg).
- Xmas: link a tag to a gift either way round (Scan tag now on a gift, held on the server for 30 seconds; or scan a blank tag and Pick a gift), retire a tag on its own, and replace a gift's tag, retiring (default) or freeing the old one; migration `0046_xmas_armed` (tw-64fn).
- Xmas: Write tags page (`/write`) for NFC Tools: the next unwritten tag's URL without `https://`, Copy and Written; tags are tracked as written (an admin scan marks one too), and Delete all blank tags now keeps written ones; migration `0045_xmas_tag_written` (tw-64fn).
- Xmas: gifts can exist before their tags (New gift (no tag), or a JSON list import, `docs/xmas/gift-import.md`), each with a status and notes; Jonathan and the dogs Beckett and Lola are recipients; the box ID on the Gifts list opens the gift; players are sent only scan times; migration `0044_xmas_gift_untagged` (ticket tw-64fn).
- Xmas: `npm run seed:xmas` clears and re-seeds the xmas tables of a dev database named by `SQLITE_PATH` (refuses production and `data.db`), and `scripts/preview.sh seed` does it for the preview (ticket tw-hegt).
- Xmas admin: retire a whole present, and un-retire it. The gift and its scans are kept, its tag is not in use, players no longer see it, and the Gifts list shows it only under Show retired (tw-uj63).
- Xmas admin: delete any tag, with its gift and scans (Tags page, gift page and Edit; the confirm names what is lost), delete all blank tags, and retire a blank tag ("Not using": its ID is never reissued, with un-retire); migration `0043_xmas_tag_retired` (ticket tw-qtwb).
- Preview: `scripts/preview.sh` seeds two more players, `alice@example.com` / `alice` (Alice) and `bob@example.com` / `bob` (Bob), and a group "Branams" owned by user 1 with every seeded login as a member (idempotent; adds only what is missing), prints all logins on server start, and lists them in `docs/dev-second-instance.md` (ticket tw-vhwf).
- Xmas admin: the Gifts list has a person filter (default All, with No recipient and any other recipient on a gift) and a case-insensitive text search over box ID, public ID, what it is, paper and recipient, which combine (ticket tw-4xyq).
- Xmas admin can view as a family player (picker and banner) to see their gift page and list; no scan is recorded (tw-6hwr).
- Xmas: the admin records what each gift is and its wrapping paper (a drop-down of papers used before, or a new one), with an optional recipient that can be set later; an Edit button on every gift replaces the Reassign link, and gifts with no recipient are highlighted; migration `0042_xmas_gift_paper` (ticket tw-z74n).
- Xmas: player screens. Scanning a tag records the scan once and shows a placeholder gift page ("Not a gift yet" for a blank or unknown tag); home lists the player's gifts, numbered by first scan, with Eastern times. `scripts/preview.sh start` now also ensures a non-admin login `player@example.com` / `player` (ticket tw-5vph).
- Xmas: admin screens (user 1) for generating a batch of tag IDs and copying or downloading their URLs as text or CSV, assigning a scanned blank tag to a new gift (box ID shown large, family buttons, optional note), reassigning, and listing gifts with scans and box ID lookup (ticket tw-cuv7).
- Xmas: new `client-xmas` app for `xmas.branam.us` (dev port 6060, preview 6160) with sign-in, an empty home and a placeholder `/g/<publicId>` gift page that a scanned URL reaches after login; Xmas card in the home directory (ticket tw-3qag).
- Xmas gift puzzle backend: `/api/xmas` for tag batches and tag URLs, gift assignment, reassignment and box ID lookup (admin), and recording and listing scans (players); migration `0041_xmas_gifts`, spec `xmas-gifts`, and a scope exception for the xmas tickets (ticket tw-tw4f).
- Internal check script `scripts/bridle-check.sh` (tests and builds only the changed clients; games when none) and vitest globs for client-time, home, proto, me and admin (ticket tw-d4kv).
- Talks: `client-talks` added to the trial scope (ticket tw-vhjj). The placeholder "New talk" entry it first added was removed again (ticket tw-wpam).
- Home directory: a Play card (`play.branam.us`, putt scorecard and card-game score tracker), visible to everyone, after Trips (ticket tw-t4wa).

### Changed

- Xmas: the family (recipient buttons, Gifts person filter, view-as picker) is now the members of the group named "Branams" except the admin, instead of a hardcoded name list; the admin screens say so when there is no such group (ticket tw-vg4z).
- Talks: removed the placeholder "New talk" entry (`/talks/new-talk`) from `client-talks/src/talks.ts`; the RAFT SDK talk is on hold (ticket tw-wpam).

### Fixed

- Xmas admin gift page: status is a drop-down that saves at once; the wrapping paper field is gone from the tag box (set it on Edit; linking or replacing a tag keeps it) (tw-75gq).
- Xmas admin: the wrapping paper field is a drop-down alone, with a + button to type a new paper (tw-zqqm).
- Xmas: the banner says a puzzle step is waiting, not that something was unlocked, when a step has only appeared; `/hunt` keeps its NEW marks on the dev and preview servers too (tw-hkmk).
- Xmas admin: the Tags page shows the "Blank tags" heading once, and the header wraps so the "View as" picker drops to its own line at phone width instead of crowding the Tags link (ticket tw-du7x).
- Deploy: `caddy reload` and `pm2 save` now run before `pm2 restart`, which kills the deploy script (it runs inside the server's process tree), so a new subdomain's site block is loaded by the deploy; a failed reload is logged and the deploy goes on (ticket tw-v85s).
- Xmas: Josiah added to the admin's recipient buttons (`FAMILY`); the admin Gifts page has a New present button that takes a tag ID or `https://xmas.branam.us/g/<id>` typed by hand, opens a known tag, and says "No such tag" for an unknown one (ticket tw-uup6).

### Internal

- Dev-servers rule: workers may run a throwaway instance on their own ports and SQLite file to verify UI in a browser, and must stop it and delete its database; the human's servers and preview stay off limits (ticket tw-8xbz).
- Manager role may run `playwright-cli` (added to its `allowed_tools`), so it can check UI before merging (ticket tw-2uzh).
- Specs: time app tagged `**App**: time` consistently (tags spec added to it, tag format normalized) and a new `time-app-shell` spec for routes, nav and PWA wiring; the entry, log, tag and edit specs already described client-time (ticket tw-qh7r).
- Proto: vitest smoke coverage for the prototype registry (unique names, components) and the picker's links, rendered to static markup (ticket tw-7eb6).
- Trips: vitest coverage for the packing page's `groupBySection` (now exported from `PackingPage.tsx`) (ticket tw-yezv).
- Play: vitest coverage for the putt scorecard's score map and per-nine totals (`holesTotal`, exported from `PuttPage.tsx`) (ticket tw-jgug).
- Home: vitest coverage for the directory's app list and the user-1-only Admin and Proto cards (ticket tw-9epu).
- Bridle trial stage 1: scope and specs rules and config now cover client-games, home, play, time, trips, proto and talks; `commands.check` is `scripts/bridle-check.sh` (ticket tw-jh8f).
