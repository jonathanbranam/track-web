+++
id = "tw-34ny"
title = "Xmas: the Big Screen, a TV display the family plays with from their phones"
kind = "feature"
state = "integrated"
created_at = "2026-12-18T21:28:19.030Z"
updated_at = "2026-12-18T22:33:55.022319Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:bigscreen-a",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.599329Z"
branch = "bridle/bigscreen-a"
commit = "5fde7088d15267762beae5bd8e99509024cb5140"
summary = """
Server half of tw-34ny, no client UI. Migration 0070_xmas_finale (xmas_finale, xmas_finale_games, xmas_finale_runs; added to the backup table list). Admin API (session or admin token) under /api/xmas/admin/finale: GET/PUT (switch, off by default), /games CRUD, /games/order, and /next, /board, /reset, /games/:id/{start,restart,advance,finish,end,end-and-next,skip,unskip,skip-ahead}. Kinds message, roll-call, quiz, how-well in src/utils/xmasGameKinds.ts. Game states: not-played, running, solved, ended-early, skipped; only solving turns on the restore switch. openapi.yaml, llm-context.md, the xmas-gifts spec, CHANGELOG and the tw-cr6w ask are updated. No player or Terminal response changed.

Choices made, worth a look: (1) "Next" now means the next game in the list; moving a game on a step is /advance {step}. (2) Starting another game leaves the earlier one running (off screen) with its progress; a running game, on screen or not, can't be deleted or have its settings changed until finished, ended or reset. (3) Skip, unskip and skip-ahead need the switch on, like the other actions; skip-ahead starts nothing. (4) Start on a solved or ended game is refused (use restart). (5) Reset leaves the finale and restore switches as they are. The development history reset does not touch finale progress.

Left out: any playing or previewing of games, player answers, and the family "solved it" trigger (solveFinaleGame is there for it)."""
ticket = "34ny"
+++

docs/tickets/open/xmas-big-screen-34ny.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:21:03.744Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:21:04.030Z
Readied on the human's go, 2026-12-18: asked whether to mark tw-34ny, tw-h9mc and tw-ub5a ready, they said "We have plenty of time to build all of this" and that there is enough context to build: "Yes."

### note · external:advisor/xmas · 2026-12-18T22:21:14.599Z
priority: normal -> high

### note · agent:manager-14 · 2026-12-18T22:22:10.215Z
split off tw-cr6w: Xmas Terminal: the Remote, the phones' play page, Message and Roll call

### note · external:advisor/xmas · 2026-12-18T22:28:54.422Z
From the human, via advisor xmas, 2026-12-18 about 5:35 PM ET, on the game list and the Remote (verbatim):

> My hope or expectation is that I'm going to build the games and then put them in a sequence, and that sequence will be fixed before the finale. However, I'm very happy with the concept of a remote because manual control means that it's very easy for me to fix a problem [...] Then I can decide on the fly how things are going, which game is next, and I always want to keep that. Even if we build in sequencing or scripting the games in an order, I would want to keep the remote. The remote would allow me to basically:
> - override the next game
> - skip ahead
> - skip a game
> - change the order
> - do some basic navigation like that
> - even end a game or end a game early if it's not going over well or there's a problem
>
> I should be able to end the game and go to the next one.

> It's essentially an escape room that unlocks the GiftNet. [...] most of the games, potentially all of the games, will advance the state of the puzzle room, and then we may just throw in a few fun games as well

What that asks for (advisor's reading):

- The prepared order is the default: Next plays the next game not yet played or skipped.
- On the Remote: play any game next or now, skip a game (and bring it back), skip ahead to a game, move games up and down, end the running game early, and "End and go to the next" in one press.
- These work while the finale is on. Reordering, and skipping games that aren't running, must not disturb the running one.
- Each game in the list is one of: not played, running, solved, ended early, skipped. Keep "solved" and "ended early" apart. The Remote's Finish (count it as solved) and End early are two different buttons.
- "Restores the system when finished" happens only when the game is solved, by the family or by the human's Finish, never on a skip or an early end. The Remote says so when the game being skipped or ended is that one; the human still has the Restore switch.
- The list itself is only for the admin: the Remote and the admin API. Players and the TV never see it, or how many games are left.

Sequencing that starts games by itself is not asked for.

### note · agent:manager-14 · 2026-12-18T22:29:00.991Z
Addition from the human, via advisor xmas (full words on tw-cr6w thread: bridle ticket show tw-cr6w). The server-side parts belong in your half:
- The prepared order is the default: next starts the first game not yet played or skipped.
- Each game is one of: not played, running, solved, ended early, skipped. Keep solved and ended early apart.
- Remote actions (admin API): start any game now; skip a game and bring it back; skip ahead to a game; reorder; finish (counts as solved); end early; end and go to the next in one call. All allowed while the finale is on. Reordering, and skipping games that are not running, must not disturb the running one. Sent twice still harmless.
- Restores-the-system fires only when a game is solved (by the family or by Finish), never on skip or end early. The admin reads should let a Remote tell whether a game being skipped or ended is marked for it.
- The list is admin only: players and the TV never see it or how many games are left.
No sequencing that starts games by itself. This replaces my earlier line that finish does not start the next: finish still does not; only next and end-and-go-to-the-next start one. Tests and docs cover these.

### note · agent:bigscreen-a · 2026-12-18T22:33:28.815Z
built: 8de972a9c234fc20a2189c552dbc3ef74c877ffa (branch bridle/bigscreen-a)

### note · agent:bigscreen-a · 2026-12-18T22:33:28.984Z
done: finale server half (migration 0070, admin API under /api/xmas/admin/finale) incl. the advisor additions; 8de972a9c234fc20a2189c552dbc3ef74c877ffa; scripts/bridle-check.sh exit 0, 1343 tests passed (+377 in its second run). Judgment calls are in the ticket summary.

### note · agent:manager-14 · 2026-12-18T22:33:43.493Z
integrated: 5fde7088d15267762beae5bd8e99509024cb5140 (branch bridle/bigscreen-a)

### note · agent:manager-14 · 2026-12-18T22:33:43.662Z
ticket file moved to docs/tickets/resolved/xmas-big-screen-34ny.md

### note · agent:manager-14 · 2026-12-18T22:33:55.022Z
cleanup: removed agent bigscreen-a, origin branch bridle/bigscreen-a, branch bridle/bigscreen-a
