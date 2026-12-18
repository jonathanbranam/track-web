---
id: tw-34ny
title: "Xmas: the Big Screen, a TV display the family plays with from their phones"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-3yd2]
---

## The ask

**Hold: design to be agreed with the human.** Don't ready this ticket without their go. This ticket is the foundation; each game on it gets its own ticket.

### The human's words, 2026-12-18 (verbatim)

> I was calling it something like a system-level login.

> What I want is a specific mode on the browser that only I can access, and it's going to be a system-level display.

> What I'm going to do is use either my laptop or an iPad, and I'm going to hook it up to our TV in the living room, and then I'm going to change this special setting. I guess it could be under my login or a separate login, maybe. Maybe using my login is easier, and then there's a button on my login that says, "Change to the system settings, system page," or something like that. It will totally take over the browser, and I'm going to full screen the browser, and then that system page is going to be fully independent.

> It shouldn't require any sort of interaction, so we're not expecting keyboards or clicking or anything on the system. At least, that's my first idea, because the system login and the TV are going to be hard to interact with. People will still be interacting from their phones, and that page needs to automatically update, change, and do different things. It needs to have a live polling system. It doesn't need to be super, super fast or anything, but it needs to have a live polling ability.

> Then we're going to work from there on different ideas on how to use this, but that's the basic thing. Give me back a technical design for how this could work, and we're going to use this in a bunch of different ways in the finale.

> One thing could be a Kahoot. We can build our own Kahoot-style game. We can also have a puzzle that's interactive and requires everybody to work together to solve on their phones. Think of things like Jackbox TV and, I forget, other games like that, where everybody's on their phone, but then there's one display on the main screen. Whatever you do on your phone interacts with that main display.

> I want to avoid any strictly real-time problems, so we're not going to expect a super fast live real-time connection here.

Everything below is the advisor's proposal.

## Name

"System" is taken: the admin already has a System screen at `/system`. Proposed: **the Big Screen** for us and the code (`/screen`), while the TV itself presents as Rudy's **GIFTNET** terminal. Other options: Mainframe, Main Terminal, Mission Control.

## The parts

| Part | Where | What it does |
|---|---|---|
| Big Screen | `/screen` on the TV's browser | Shows the current scene. Takes no input. |
| Remote | `/remote`, admin only, on the human's phone | Picks the scene, starts, pauses, next, blank, start over. |
| Phones | `/play` for the family | Shows what this player can do now, or "look at the TV". |
| Server | the existing Hono app and SQLite | Holds the one true state. Everything else asks it. |

**Scenes:** the TV always shows one scene (idle, a message, a quiz, a puzzle). A scene is one module with the same few pieces: what the TV sees, what a given player sees, what a player may do, how time moves it on, a TV component and a phone component. A new game is a new scene, with no change to the plumbing.

## Putting a browser in Big Screen mode

1. The human signs in on the laptop or iPad and presses "Use this browser as the Big Screen" on the System screen.
2. The server gives that browser a screen-only pass and **ends the admin login in it**. The pass can only read what the TV shows.
3. The page fills the window, asks for full screen, keeps the display awake and unlocks sound. Browsers allow these only after a press, and this is the one press.
4. The human can end the pass from the Remote. Using that browser as admin again means signing in again.

**Why not stay signed in as admin:** that browser sits in the living room, and the admin pages show what every gift is and who it is for. One swipe back would show them. The `sid` cookie covers all of `*.branam.us`, so ending it signs that browser out of the other apps too.

The pass: a random token in its own HttpOnly cookie for the xmas host only, stored as a hash, as sessions are. It is accepted by the screen route and nothing else.

## Live updates: polling

- The TV asks about every second, phones every 2 seconds while a scene needs them, and otherwise about every 10.
- Each answer carries a version number. The asker sends the last one it has and gets a tiny "nothing new" if it hasn't changed.
- Ten devices make about 6 small requests a second, which the server can carry.
- Expect a tap to show on the TV in 1 to 3 seconds. Scenes are designed so that doesn't matter.
- Builds on `pollWhileVisible` and `usePolled` (`client-xmas/src/player/poll.ts`, 5 seconds today). WebSockets or server-sent events would be faster, but add reconnect handling and aren't needed for this. They could replace polling later without changing the scenes.

## Avoiding real-time problems

- **The server's clock decides.** Each timed step has an end time kept on the server. Answers include the server's time, so every device counts down correctly even if its own clock is off.
- **No background timers.** When anyone asks, the server first moves the scene on if its time is up. A server restart in the middle loses nothing.
- **Late taps:** an answer counts if it reaches the server within a second or two of the end.
- **Fair speed points:** a player's time runs from when their own phone was first sent the question, not from when the TV showed it.
- **Repeated taps are harmless:** each action names the step it belongs to, so a retry or an old tap does nothing.
- **Lost connection:** the TV keeps its last picture and shows a small mark until it is back. A phone that reloads gets the same step back.

## Data

- `xmas_screen`: one row with the scene, its step, its settings and state (JSON), the version and when the step ends.
- `xmas_screen_actions`: what each player did (run, step, user, value, time), one per player and step unless the scene allows more.
- `xmas_screen_passes`: hashed passes, when made, last seen, ended.

One display and one scene at a time. No rooms or join codes: the family is already signed in. The `game_rooms` tables in the games app solve a different problem and aren't reused.

## Secrecy

- The TV and phones are never sent an answer before it is revealed. The TV's browser is in plain view, so it counts as a player here.
- A player's answer goes to the TV only when the scene shows it.
- No gift detail reaches the TV unless the human puts it in a scene.

## On the TV

- Large type, high contrast, a margin for TVs that cut the edges off, nothing to click, pointer hidden. Plain React and CSS, no Phaser.
- **A laptop is the better choice:** it fills a widescreen TV. An iPad mirrors its own shape, leaving black bars, and may show a close button in full screen.
- Use the browser's own full screen (on a Mac, Control-Command-F). Full screen started by a page ends if the page reloads.
- Turn off sleep and notifications on that device.
- **Don't push to main during the finale.** A deploy rebuilds on the same small server and would slow everything.

## First version (this ticket)

1. Big Screen mode, the pass, the Remote, and the phones' `/play` page with a banner that sends players there when a scene wants them.
2. Three scenes: **Idle** (GIFTNET status and lines from Rudy), **Message** (text typed on the Remote) and **Roll call** (everyone presses a button on their phone and their name lights up on the TV).

Roll call is the test: if it feels right in the living room, the plumbing is ready for real games. It should work in both the live and the present-opening phases.

Admin can preview the TV view in a normal tab without turning the browser into the Big Screen.

## Games after that, each its own ticket

- **Quiz (Kahoot style):** the question on the TV, answers on the phones, then who answered, the right answer and the scores. Steps: get ready, question, reveal, scores. Questions are entered in advance.
- **Work together:** each phone gets a different piece (a symbol, part of a code, one letter) and the TV shows the shared lock. Nobody can solve it alone.
- **Rudy's reactor:** everyone must hold their button within the same 10 seconds. Feels live, and 2 seconds of delay doesn't hurt it.
- **Vote:** the family picks what happens next.

## Questions for the human

1. Is "the Big Screen" the name?
2. When is the finale, and which game matters most for it?
3. Will anyone without an account play (grandparents, guests)? They would need a join code.
4. Does the human play too, or only run it from the Remote?
