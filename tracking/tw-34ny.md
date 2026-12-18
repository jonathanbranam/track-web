+++
id = "tw-34ny"
title = "Xmas: the Big Screen, a TV display the family plays with from their phones"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T21:28:19.030Z"
updated_at = "2026-12-18T22:29:00.991490Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:bigscreen-a",
]
priority = "high"
priority_at = "2026-12-18T22:21:14.599329Z"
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
