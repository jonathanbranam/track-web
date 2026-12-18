---
id: tw-kcqy
title: "Xmas: Snowflake, a Spelling Bee style game with clue words"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3yd2, tw-bwwd, tw-4ddp]
resolved: 2026-12-18T17:05:03Z
---

## The ask

**Wanted live Saturday 2026-12-19.** The human gave the design answers and the launch date on 2026-12-18; build what "Decided" says. Where the sections below it differ, "Decided" wins.

## Decided (2026-12-18)

The human, verbatim, answering whether the words are the clue (1), whether lengths show from the start (2), and when it is for (3):

> 1. Clue words are the clue. the clue text message contains a hint to understand the meaning behind the clue words. Same as today
> 2. Let's add that as an optional Hint they can request.
> 3. This is for the Xmas site but I want to launch the game tomorrow on schedule. We can alternate between connections spelling bee and other extra games but there will always be a daily wordle.

> The system randomly shuffling is good but it really frustrates Esther so that is the first behavior that needs a flag for "make the game easier" - remove the random shuffling from connections and spelling bee and future similar games.

What that means for the build:

- **Clue:** the clue words are the clue. Finding all of them solves the puzzle and shows its unlock text, as in the other games; that text hints at what the words mean.
- **Hint:** a button any player can press shows the lengths of the clue words not found yet. Lengths are not shown or sent before that. It costs nothing (advisor's assumption).
- **Days:** puzzles are entered by date, and a day without one shows nothing. The human alternates this with Connections; Word Guess stays daily. No scheduling to build.
- **Easier mode:** Rudy never rearranges the letters for a player with the flag from the xmas-easier-mode ticket. Whichever lands second connects the two; don't wait for it.

**First version:** rules 1 to 6, the Snowflake look and name (idea A), the length hint, and the cosmetic glitches. Dropped: idea B, since its blanks would show the lengths and the unlock text does that job. Not now: C, D, E, Lost letter, Rudy lies. The human saw this first version suggested and didn't object; the dropping of B is the advisor's reading.

**If time runs short,** cut in this order: cosmetic glitches, score, leaderboard. Never cut secrecy, the admin screen and API for entering puzzles, or "Try it": the human has to enter and check the first puzzle before it goes out.

Production still needs the human's own go to push to main, as always.

### The human's words, 2026-12-18 (verbatim)

> The family loves the games and they've requested more variety! They'd like more imitations of NYT games and other simple puzzle games.

> I'm trying to see if Spelling Bee would work - I think it could and we could have specific words that are clues and show "Found N of M clue words" for each day. We could also alter the game slightly to make it more "ours"; create a ticket and add the rules for the game to the ticket design and suggest ideas for minor changes and how the glitching would work

First request: a Spelling Bee style game on the xmas site, some of each day's words are clues, and the page shows "Found N of M clue words". Everything from here down is the advisor's proposal, kept for reference.

## The original's rules (NYT Spelling Bee)

- Seven different letters: one in the centre, six around it.
- Make words of 4 or more letters. Every word must use the centre letter. Letters may be reused.
- No proper nouns, hyphenated words or obscure words (an editor picks each day's list).
- A 4-letter word scores 1 point; a longer word scores 1 per letter. A pangram (uses all seven letters) scores 7 extra. Every puzzle has at least one.
- Ranks go by share of the day's possible points: Genius is usually given as 70%, Queen Bee is every word.
- There is no losing and no limit on tries. Shuffle moves the outer letters.

## Proposed rules for ours

1. One puzzle per date, opening at midnight Eastern; past days stay playable. Each player plays their own.
2. Seven letters, centre letter required, 4 letters or more, reuse allowed, as in the original.
3. **The goal is the clue words.** The admin picks them for the day. The page shows "Found N of M clue words", and the puzzle is solved when all M are found. It can carry an unlock text like the other games.
4. Any other dictionary word is a bonus word: accepted, scored and listed, but not needed.
5. A wrong entry costs nothing. The reply says why: too short, missing the centre letter, already found, or not a word.
6. A clue word gets its own fanfare and goes into a separate list above the bonus words.

**Why not "find them all" or percentage ranks:** Word Guess's dictionary (`an-array-of-english-words`, 274,937 words) is far bigger than the NYT's edited lists. The letters of SLEIGHT with L in the centre accept 322 words, many obscure. It is good for accepting what players type, and useless as a total. So show a count and a score, never "of 322".

Example: letters S L E I G H T, centre L. Clue words SLEIGH, LIGHT, SHELL, TITLE. SLEIGHT uses all seven.

## Ideas to make it ours (pick any)

- **A. Snowflake (recommended).** Seven hexagons already look like one. Call the game "Snowflake"; a word using all seven letters is a "Blizzard".
- **B. Fill in Rudy's message (recommended).** The clue words are blanks in an intercepted note: "LOOK BEHIND THE _____ NEAR THE _____". Each one found fills its blank, so the words are the clue, and the blanks show the lengths.
- **C. Recovery meter.** Bonus words raise the "file recovery" bar used on the broken-system page. At set points it gives a nudge, such as the first letter of a clue word. Extra words then help a stuck player.
- **D. Frozen letter.** One outer letter starts iced over and thaws after the player finds 5 words. Clue words needing it come late.
- **E. Family total.** Show how many different words the family has found together. Counts only, no words.

## How the glitching could work

Same rule as Connections: a glitch never costs anything, changes an answer, or lets a tap land on the wrong tile.

Cosmetic, on every puzzle:

- A letter garbles for a moment.
- One outer tile shows static, labelled TAP TO REPAIR, until tapped.
- A wrong word shudders the board, with a line from Rudy.
- Rudy rearranges the six outer letters when the player is idle, using Connections' idle timer and tap guard. The centre stays put, and so does the word being typed.

Per puzzle, set by the admin, off by default:

- **Lost letter** (like the Connections broken tile): one outer tile says LETTER LOST all day. It can still be used and types as a blank; the player works out what it is from which words are accepted. The server never sends the letter until the puzzle is solved, so accepted words show the blank too.
- **Rudy lies:** once in the game, Rudy rejects a good bonus word as "not a word". Entering it again works. The player is told he may lie that day, and he never lies about a clue word.

The stages could set how often the cosmetic ones happen: more during the takeover (from 12/20), none once restored (12/25). With Reduce Motion: no animation, and the idle rearranging happens without it, as in Connections.

## Suggested first version

Rules 1 to 6, ideas A and B, and the cosmetic glitches. Leave C, D, E, Lost letter and Rudy lies for follow-ups; they matter less than having it playable before the 24th.

## Building notes

- **Secrecy:** no response to a player may hold an unfound clue word. The server judges every entry. It may send M, and the lengths once the player asks for the hint.
- **Admin:** enter the letters, centre and clue words by date. Refuse a clue word the letters can't make. Clue words are accepted even when not in the dictionary (names, RUDY). Say whether any dictionary word uses all seven letters. Helpful: type the clue words and have it work out the letters and possible centres.
- **Clue words are limited:** together they can use at most 7 different letters and must share one. Choose the words first, then the letters.
- **Memory:** the production host has 1 GB. `isDictionaryWord` loads one word length at a time and keeps it; this game would touch many lengths. Consider working out a puzzle's accepted words once, when it is saved.
- **Rude words:** the dictionary has them. Accept them quietly, and never show one player's bonus words to another.
- **Fits the rest of the site like the other two games:** calendar day, NEW banner, activity counts, admin "Try it", sharing near the end, play-history reset, backup. No edits to letters or clue words once someone has played.
- **Leaderboard:** "fewest mistakes" doesn't apply. Suggest solved, first solves and most words found. Overall completion would count these puzzles too.
- Taunts should come through tw-bwwd's API if that lands first. Hints for flagged players are tw-3yd2; this game could join it later.

## Sources

- https://en.wikipedia.org/wiki/The_New_York_Times_Spelling_Bee
- https://beebom.com/puzzle/how-does-spelling-bee-scoring-system-work
- https://beebom.com/puzzle/spelling-bee-ranks-explained/
