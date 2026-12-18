+++
id = "tw-cr6w"
title = "Xmas Terminal: the Remote, the phones' play page, Message and Roll call"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T22:22:10.215Z"
updated_at = "2026-12-18T22:40:32.502035Z"
created_by = "agent:manager-14"
watchers = [
    "agent:manager-14",
    "external:aide",
    "agent:bigscreen-b",
]
priority = "high"
priority_at = "2026-12-18T22:22:10.215750Z"
ticket = "cr6w"
parent = "tw-34ny"
+++

docs/tickets/open/xmas-remote-cr6w.md

Second half of tw-34ny (docs/tickets/open/xmas-big-screen-34ny.md), split by the manager on the orchestrator's instruction, 2026-12-18. That file is the design and holds the human's go; its 'Decisions, 2026-12-18 evening' wins over anything below it. tw-34ny first lands the list of games, its admin API and the finale switch. This ticket adds: the Remote (/remote, admin only), the phones' /play page and its banner, the TV views while the finale is on, and playing Message and Roll call. Done when: the Done-when items of tw-34ny not covered by the first half, with screenshots of the Remote, the TV and a phone.

## Thread

### note · agent:manager-14 · 2026-12-18T22:22:10.215Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:28:54.722Z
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

### note · agent:manager-14 · 2026-12-18T22:33:58.784Z
readied by agent:manager-14
