---
id: tw-34ny
title: "Xmas: the GIFTNET Terminal, a TV display the family plays with from their phones"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-18T22:33:43Z
---

## The ask

The human gave the go on 2026-12-18 (below). This ticket is the foundation; each game on it gets its own ticket.

### The human's words, 2026-12-18 (verbatim)

> I was calling it something like a system-level login.

> What I want is a specific mode on the browser that only I can access, and it's going to be a system-level display.

> What I'm going to do is use either my laptop or an iPad, and I'm going to hook it up to our TV in the living room, and then I'm going to change this special setting. I guess it could be under my login or a separate login, maybe. Maybe using my login is easier, and then there's a button on my login that says, "Change to the system settings, system page," or something like that. It will totally take over the browser, and I'm going to full screen the browser, and then that system page is going to be fully independent.

> It shouldn't require any sort of interaction, so we're not expecting keyboards or clicking or anything on the system. At least, that's my first idea, because the system login and the TV are going to be hard to interact with. People will still be interacting from their phones, and that page needs to automatically update, change, and do different things. It needs to have a live polling system. It doesn't need to be super, super fast or anything, but it needs to have a live polling ability.

> Then we're going to work from there on different ideas on how to use this, but that's the basic thing. Give me back a technical design for how this could work, and we're going to use this in a bunch of different ways in the finale.

> One thing could be a Kahoot. We can build our own Kahoot-style game. We can also have a puzzle that's interactive and requires everybody to work together to solve on their phones. Think of things like Jackbox TV and, I forget, other games like that, where everybody's on their phone, but then there's one display on the main screen. Whatever you do on your phone interacts with that main display.

> I want to avoid any strictly real-time problems, so we're not going to expect a super fast live real-time connection here.

Everything below is the advisor's proposal.

## Decisions, 2026-12-18 evening (these win over anything below)

The human's words:

> I don't understand what "combine the clues" means. [...] let's put that off for now.

> let's build the solution such that we could use each of these games more than once.

> Let's make sure there's a page, a site page on the site, that can do scanning in order, and that the API lets me build the games. The order of the games as well is something that should be controlled through the API.

> I think the remote, I guess, allows me to switch. I haven't seen the real design on the remote, but we haven't really figured out all the games yet, so I'm not too worried about that. Let's work through the games one by one.

What that means here:

- **Games are a list, not fixed scenes.** Each entry is a game of some kind (scan in order, scan together, a quiz) with its own title, text and settings. The same kind can be in the list any number of times, each with its own progress.
- **The admin API builds it:** create, read, change, delete and reorder the games, with an admin session or admin API token. Bad settings are refused with a clear message. A game that is running can't be deleted or have its settings changed.
- **The Remote runs it:** the list in order, the current game, Start, Next, Start over, Finish, and Show the status board. Any game can be started out of order. Finishing a game doesn't start the next: the TV waits for the human.
- **A game may restore the system when finished** (a setting on the game, off by default). It turns on the same switch as tw-pcv8.
- **"Item", not "gift":** what is scanned is any tag, on a present or anything else.
- **Combine the clues is put off.** Don't design for it.
- **Each game is its own ticket:** scan in order (approved), scan together, choose an answer.
- **Between games the TV shows the status board** (tw-qsrb, built) in place of the Idle scene.

### The finale switch, and the go

> The finale is going to be Christmas Eve, which is 6 days away. We have plenty of time to build all of this. What's going to take longer than building is actually designing and deciding all the questions and things.

> The finale should only turn on when I turn it on. Have I said that already? It's a switch to start the finale. Nothing starts that doesn't start on a timer. [The advisor reads this as: nothing starts by itself on a timer.]

> Do I think you have enough context to build the final screen game on top of what we have already in the GiftNet terminal? Yes.

- **Start the finale** is a switch on the Remote with a confirmation, and can be turned off again. No date or timer sets it.
- **Until it is on**, no game can start, and nothing a player can open or fetch mentions the finale, the Remote or any game: no banner, and `/play` looks like any unknown page. The TV shows the status board as it does today. The admin can build, read and preview games.
- **Turning it on starts no game.** The TV says the finale has begun, the phones get the banner to `/play`, and the human starts the first game.
- **Turning it off** goes back to the status board and keeps all progress.
- Timers exist only inside a game the human has started (scan together, a question's time).
- A "start everything over" on the Remote clears all games' progress, with a confirmation, for after a rehearsal. It keeps the games themselves.

## Decided so far (2026-12-18)

- **Name: the GIFTNET Terminal.** The human: "You said the GiftNet terminal. That's perfect. I think that's what we call it." Route `/terminal`. ("System" is already the admin settings page.)
- **The human runs it and doesn't play:** "probably I'm just running it and not playing because I can't very well play a game that I know the answer to." A skill-based game could be different; none is planned.
- **A button on the human's login, not a separate login:** "The choice we've had here is better to have it be a button." They are sending another advisor's notes (gift-puzzle), which add ideas and "don't override what we've discussed here".
- **Getting back to admin** on that browser is signing in again, as built in tw-qsrb. No PIN.

- **Built first, as its own ticket (tw-qsrb, xmas-terminal-board):** Terminal mode and a family status board. This ticket then covers the Remote, the phones' page, scenes and roll call. Where "First version" below differs, this wins.
- **Restoring the system:** the date goes away and the human gets a switch with a confirmation (tw-pcv8, xmas-restore-switch). The finale's last step may turn the same switch on.
- **The good AI is ELF** (the default name in the settings); Rudy and ELF both speak on the TV.

## The parts

| Part | Where | What it does |
|---|---|---|
| Terminal | `/terminal` on the TV's browser | Shows the current scene. Takes no input. |
| Remote | `/remote`, admin only, on the human's phone | Picks the scene, starts, pauses, next, blank, start over. |
| Phones | `/play` for the family | Shows what this player can do now, or "look at the TV". |
| Server | the existing Hono app and SQLite | Holds the one true state. Everything else asks it. |

**Scenes:** the TV always shows one scene (idle, a message, a quiz, a puzzle). A scene is one module with the same few pieces: what the TV sees, what a given player sees, what a player may do, how time moves it on, a TV component and a phone component. A new game is a new scene, with no change to the plumbing.

## Putting a browser in Terminal mode

1. The human signs in on the laptop or iPad and presses "Use this browser as the Terminal" on the System screen.
2. The server gives that browser a display-only pass and **ends the admin login in it**. The pass can only read what the TV shows.
3. The page fills the window, asks for full screen, keeps the display awake and unlocks sound. Browsers allow these only after a press, and this is the one press.
4. The human can end the pass from the Remote. Using that browser as admin again means signing in again.

What that means in the browser: today it holds one cookie, `sid`, the key to the human's account. The button's request, in one step, checks that key is the admin's, makes a new random pass, stores its hash, sends the pass back as a second cookie, deletes that `sid` session on the server and clears the cookie. The browser is left holding only the pass.

- **Only the admin can make a pass**, so finding the `/terminal` address is no use: without a pass it shows nothing.
- **Other devices are not affected.** The human's phone has its own session and stays signed in, which is what runs the Remote.
- **Getting back in:** open the normal sign-in page in that browser and sign in as usual.
- **Tip:** do this in a separate browser profile or a private window, so the laptop's everyday browser stays signed in to everything.
- **If a PIN is wanted instead:** the server would mark the admin session locked, refuse it everything but the terminal, and unlock it on the PIN, with limited tries. It works, but it is more to build, and the account's key stays in the living room.

**Why not stay signed in as admin:** that browser sits in the living room, and the admin pages show what every gift is and who it is for. One swipe back would show them. The `sid` cookie covers all of `*.branam.us`, so ending it signs that browser out of the other apps too.

The pass: a random token in its own HttpOnly cookie for the xmas host only, stored as a hash, as sessions are. It is accepted by the terminal route and nothing else.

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

- `xmas_terminal`: one row with the scene, its step, its settings and state (JSON), the version and when the step ends.
- `xmas_terminal_actions`: what each player did (run, step, user, value, time), one per player and step unless the scene allows more.
- `xmas_terminal_passes`: hashed passes, when made, last seen, ended.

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

1. Terminal mode, the pass, the Remote, and the phones' `/play` page with a banner that sends players there when a scene wants them.
2. The list of games, its admin API and the Remote (see Decisions, above).
3. Two simple kinds to prove it: **Message** (text typed on the Remote) and **Roll call** (everyone presses a button on their phone and their name lights up on the TV).

Roll call is the test: if it feels right in the living room, the plumbing is ready for real games. It should work in both the live and the present-opening phases.

Admin can preview the TV view in a normal tab without turning the browser into the Terminal.

## Games after that, each its own ticket

- **Quiz (Kahoot style):** the question on the TV, answers on the phones, then who answered, the right answer and the scores. Steps: get ready, question, reveal, scores. Questions are entered in advance.
- **Work together:** each phone gets a different piece (a symbol, part of a code, one letter) and the TV shows the shared lock. Nobody can solve it alone.
- **Rudy's reactor:** everyone must hold their button within the same 10 seconds. Feels live, and 2 seconds of delay doesn't hurt it.
- **Vote:** the family picks what happens next.

## The finale: notes from advisor gift-puzzle (2026-12-18)

Ideas sent at the human's request (message m-3456). The human: "I think the technical implementation may differ in a few ways, but the idea is the same." What is agreed above wins.

**What the finale is (from the human):** the last puzzle. Solving it restores access to the gift system, and nothing the players do earlier can. The human keeps an override but expects to give hints instead. Mechanisms they like:

- a different clue for each person, which the family must combine;
- presents scanned in the right order, by anyone, with a confirmation of the order;
- everyone scanning the same present close together in time ("a minute may be too short, scanning can be fiddly").

**What the TV could show (gift-puzzle's ideas):** who just scanned; one light turning green per right scan, and Rudy laughing and the row going dark on a wrong one; a countdown for the scan-together step; a slot per person that fills with their piece; Rudy more nervous as they get closer; at the end Rudy shutting down, ELF back and the system restoring live.

**How it fits this design (advisor xmas):** each mechanism is a scene, and these come before the quiz if the finale needs them. The foundation needs three things for them:

- **Scans feed the scene.** A present scan while a scene is listening also counts as that player's action in it, through the normal scan page. The TV shows the player and right or wrong, never whose gift it is.
- **The Remote can also** send a hint to the TV, skip a step and mark a step done (the override).
- **Finishing can restore the system.** Stage 4 (restored) is now only the human's switch (tw-pcv8); a game marked for it turns on the same switch when finished. Present opening stays the human's own switch, with a button on the Remote.

For scanning together, start with 3 minutes, changeable on the Remote while it runs.

## Settled, or assumed

- The finale is Christmas Eve, 2026-12-24.
- Everyone who plays has an account. No join codes (asked twice, not answered; assumed).
- The status board may be on the TV before the finale.

## Done when

- Tests: the switch (nothing starts or shows before it); building, changing and reordering games through the API, with a session and with an admin token; two games of one kind with separate progress; the Remote's actions, sent twice; a server restart in the middle of a game; a player can't reach the Remote or the admin API; the TV's pass still only reads; no unplayed game's content in any TV or player response.
- Roll call and Message played in a browser with a TV page, a Remote and at least two players. Screenshots of the Remote, the TV and a phone named on this thread: the human has not seen the Remote yet.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated. The API for building games is written so that an agent with an admin token can use it from the docs alone.
- On dev and the preview; production needs the human's go.
