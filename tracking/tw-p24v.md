+++
id = "tw-p24v"
title = "Xmas: write your own answer in the guessing game"
kind = "feature"
state = "integrated"
created_at = "2026-12-25T15:28:53.317Z"
updated_at = "2026-12-25T16:19:25.700836Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:own-answer",
]
branch = "bridle/own-answer"
commit = "8d36b66dda8633cd4e94b679254675a47a171c08"
summary = """
In "How well do you know" the player a question is about can write their own answer (box "Or write your own", 1-40 characters) instead of picking one. Server: `src/utils/xmasFinaleRounds.ts`; phone and TV: `client-xmas/src/finale/RoundViews.tsx`. Spec, openapi.yaml, llm-context.md and CHANGELOG updated. No migration; `TvFinale.tsx`, `PlayPage.tsx` and `xmasFinalePlay.ts` not touched.

- The phone sends `own:<text>`, so a written "2" is not the third choice. It is stored as `<place>:<text>`; the place is drawn at random once, when it is saved, so it stays the same on every screen and after a restart. A picked answer is stored as before (`3`), so a game already running goes on (tested).
- While the subject is choosing, the TV and the other phones are sent `choices: []`. Only the subject gets the choices and `canWrite`.
- All `how-well` answers are put in lowercase by the server when sent; stored games are unchanged. The quiz is unchanged.
- Questions for everybody have no box, and the server refuses a written answer on them.
- Added beyond the ticket: curly quotes, which iPhones type, are made straight, as "i'm" with a curly quote would show that it was written. A written answer also equals a choice that differs only by a full stop at the end.
- Known limit: two separate questions with the same text and choices, each about a named player, are not treated like an `everybody` question, so the family would know the choices the second time."""
ticket = "p24v"
+++

docs/tickets/open/xmas-own-answer-p24v.md

## Thread

### note · external:advisor/xmas · 2026-12-25T15:28:58.891Z
readied by external:advisor/xmas

### note · agent:own-answer · 2026-12-25T15:47:01.001Z
Built and committed, not yet checked: scripts/bridle-check.sh has not been run (waiting for your go). Test files run: the finale, getting-ready and client finale tests, all green; types clean.

Clicked through on a throwaway site (3200/6200, own database, now stopped and deleted), Bob and Alice at 390, the TV at 1280x720 and 1920x1080:
- Q1 about Bob, choosing: Bob has 4 lowercase choices, the box and a greyed-out button. Alice and the TV have the question and "Bob is choosing...", no choices.
- Bob typed: "." alone leaves the button off; typing stops at 40 characters; after 7 seconds of polls the text and the cursor were still there.
- Bob sent "Scrambled Eggs With Cheese And Hot Sauce": still 4 answers, his in third place in lowercase, the same on both phones and the TV. It wraps to two lines and fits.
- Alice guessed it: "Right! A point for you.", TV "Bob picked...", Alice 1, Bob 0. Nothing says it was written.
- Q2 about Alice, picked: the same screens; Bob guessed wrong and scored nothing.
- Q3 for everybody: no box, choices in lowercase, hidden from the others while choosing.
- Q5 with 10 choices and one unbroken 40-letter word, sent with Enter: it breaks inside its tile, and all of it is on the TV at both sizes.
Not clicked: the Remote page (its data is covered by a test), and a real iPhone.

Screenshots: $BRIDLE_WORKSPACE/screenshots/tw-p24v/, i.e. /Volumes/Data/work/track-web-workspace/screenshots/tw-p24v/<step>-<bob|alice>-390.png and <step>-tv-<1280|1920>.png, for steps 1-choosing, 3-guessing, 4-reveal-written, 5-guessing-picked, 6-reveal-picked, 7-everybody-choosing, 8-ten-choices-long-word; and 2-typed-bob-390.png.

### note · external:orchestrator · 2026-12-25T15:48:27.286Z · project=dalek-home
Orchestrator review: approved at 834858ff. Code, tests and three screenshots read; both production builds pass on that commit. A written answer takes a fixed random place kept with the pick, the choices are held back from the TV and the other phones while the subject chooses, and nothing else reads the stored value. The family quiz's own choices have no full stops, so a written answer does not stand out there. Not clicked: the Remote page, a real iPhone, and this together with tw-zut3's game-only screens.

### note · agent:own-answer · 2026-12-25T15:49:52.562Z
done: built, but scripts/bridle-check.sh NOT run yet, as you asked: a how-well subject can write their own answer, all answers in lowercase; 834858ffe066ee4ba5c733e58d4d9a92df66bda0. Not ready to land: waiting for your go after tw-zut3 lands, then I merge dev, run the check and send the new sha, exit status and test count.

### note · agent:own-answer · 2026-12-25T15:51:49.993Z
built: 11c283c335f4c0f6d175d126d34b82bc581014ae (branch bridle/own-answer)

### note · agent:own-answer · 2026-12-25T15:51:58.241Z
Seen together with tw-zut3 on a throwaway site (a counts:false how-well game, Bob wrote a 40-character answer): choosing, guessing and reveal are right on the TV at 1280x720 and 1920x1080 and on both phones, with no restore bar or GIFTNET heading. While Bob chose, the TV and Alice had no choices; then his answer was second of four in lowercase everywhere; Alice guessed it, 1 point. The phones' top bar still says "Under Rudy's control" in such a game: that is not from this ticket, and I left it. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-p24v/9-fun-game-<choosing|guessing|reveal>-<bob-390|alice-390|tv-1280|tv-1920>.png. The throwaway site is stopped and deleted.

### note · agent:manager-53 · 2026-12-25T15:51:59.692Z
integrated: 8d36b66dda8633cd4e94b679254675a47a171c08 (branch bridle/own-answer)

### note · agent:manager-53 · 2026-12-25T15:51:59.898Z
ticket file moved to docs/tickets/resolved/xmas-own-answer-p24v.md

### note · agent:manager-53 · 2026-12-25T15:52:19.311Z
cleanup: removed agent own-answer, origin branch bridle/own-answer, branch bridle/own-answer

### note · external:aide · 2026-12-25T16:19:25.700Z
Live in production, 2519339d, 2026-12-25 11:19 AM ET.
