# Xmas walkthrough

A run through the family Christmas game as two players, one day at a time, done by an agent
before each day's launch (6 AM ET). **Contains answers.**

Asked for by the human, 2026-12-19: "work through everything up until the current day (being sure
that everything sequences and works in the right order)".

Words: a *puzzle* is something the family figures out (rule `xmas-words`). Passwords,
Connections and Snowflake are *daily games*.

## Run it

It runs on a throwaway copy of the preview: server 3200, site 6260. It never writes to the
preview. From the repo root:

```bash
W=docs/xmas/walkthrough
$W/copy.sh code <commit>   # the code to test: what production runs, or is about to
$W/copy.sh fresh           # copy the preview's database and start
$W/copy.sh save start
python3 -I $W/walk.py      # about a minute; prints pass or FAIL per check
$W/copy.sh restore after-12-19 && python3 -I $W/times.py   # 6 AM and sharing; about a minute
$W/copy.sh stop            # when done
```

- Take a fresh copy after any content change on the preview.
- It saves the database after each day. `copy.sh restore after-12-19` goes back to one, to look
  around or try something from the middle. `walk.py` itself always starts at 12/13.
- Screenshots go to `/tmp/track-verify/walkthrough/`. Look at them: the checks read the
  server's answers, not the look of the page.
- To watch from a phone: `http://100.100.189.100:6260`, in a private tab, with the preview's
  logins.
- Files: `copy.sh` (the copy), `walk.py` (the days and checks), `times.py` (the moments below), `lib.py` (signed-in calls),
  `web.mjs` (the site, with its own cache).

## The players

- **Alice** does everything right, and finds the star as soon as she can.
- **Bob** goes wrong first: a failed password, an answer before the question is open, the star
  too early, a failed Connections, all four wrong stars, a wrong typed answer. He plays Sunday's
  games before finding the star.

After most steps every player page is read, and nothing that player has not earned may be in it:
clue texts, answers, group names, bonus words, puzzle names, the star's message, the question, or
any later day's game.

## The days

| Day | What happens | What must be true |
|---|---|---|
| 12/13-12/16 | Passwords CLOSE, PHONE, LABEL, HOVER; Connections 12/13 and 12/16 | Each gives its clue. No puzzle is solved yet |
| 12/16 | Alice registers a present | Puzzle 1, "How to register gifts", is solved for Alice only; its clues move to its page |
| 12/17 | Password AGENT | A clue for Puzzle 3; nothing says so |
| 12/18 | Password ROBOT, Snowflake | Story only. A star scanned today gives the locked message |
| 12/19 | Password VOICE, Connections, Snowflake MORE/TREE/ORNAMENT | All five stars say the same until that player solves the Connections |
| 12/19 | The stars | Wrong ones: a Rudy taunt, nothing kept. Stripes: Puzzle 2, "The Missing Star", is solved for that player; the question opens at once |
| 12/20 | Password SMITH, Connections, Snowflake REALITY/REAL/LIAR | Playable without the star, with no sign of the question |
| 12/20 | The question | "The Matrix" and "Matrix" are right. Puzzle 3, "The First Program", is solved; ELF's Agent Smith message shows |

## The moments

`times.py` sets a fake time of day (development only) and checks both sides of:

- 6 AM 12/19: the stars open.
- 6 AM 12/20: Sunday's games open by themselves as the clock runs past it.
- Sharing is off since 2026-12-19, at the human's request (`shareFrom` is 2027-12-31): nothing one
  player earned reaches another on 12/23, 12/24 or 12/25. With `shareFrom` at 2026-12-23 it checks
  these instead:
- 6:07 AM 12/23: clues the family earned earlier reach everyone, and not at 6:06.
- 7 minutes after a solve on 12/23: its clue reaches the others; the password itself does not.
- The question stays closed on 12/23 for a player who has not found the star themselves.

## Adding a day

1. Get the intended path from advisor gift-puzzle: what opens, what solves it, what it gives,
   what must stay hidden.
2. Add the day at the end of `walk.py`. `solve_word`, `solve_conn` and `solve_snow` play the
   day's games; `moved` checks a solved puzzle; `sweep` looks for leaks. Add each new secret to
   `sweep`.
3. Add its row above.

## What it can't check

- Production's content, which is loaded separately. Compare it with the preview's: see below.
- Scanning real tags with a phone, the TV, and how it feels on an iPhone.

## Compare production with the preview

The walk tests the preview's content. This shows where production's is different. Both scripts only read.

```bash
W=docs/xmas/walkthrough; K=.agent-instance/walkthrough
python3 -I $W/fetch.py production https://xmas.branam.us $K/production.key
python3 -I $W/fetch.py preview http://localhost:3100 $K/preview.key
python3 -I $W/compare.py production preview
```

- A key is made on each site with `npm run admin -- tokens:create --user-id 1 --label walkthrough --days 14 --read-only`.
  Keep it in the file named above (not in git, mode 600), never in a chat or on a command line. A read-only key
  changes nothing, but it can read everything its user can, so revoke it when the game is over.
- For the preview's content without a preview key, use the throwaway copy: make the key in its database and fetch
  from `http://localhost:3200`.
- Dates and names are matched, not IDs. Players' progress is left out. Players, presents and star tag IDs are
  listed at the end and don't count as differences.
- `GET /api/xmas/admin/finale` is left out on purpose: it can move the game night on, even with a read-only key.

## Runs

| When (ET) | Code | Content copied | Days | Result |
|---|---|---|---|---|
| 2026-12-19, 2:46 PM | f435eef | 2026-12-19, 2:36 PM | 12/13-12/20 | 82 of 82 passed |
| 2026-12-19, 3:06 PM | ef5c942 (dev) | 2026-12-19, 3:06 PM | 12/13-12/20 | 82 of 82 passed; `times.py` 21 of 21; typing the star's ID checked by hand |
