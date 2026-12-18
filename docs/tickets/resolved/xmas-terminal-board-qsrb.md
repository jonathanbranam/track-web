---
id: tw-qsrb
title: "Xmas: GIFTNET Terminal, first version: a family status board for the TV"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-34ny]
resolved: 2026-12-18T22:06:15Z
---

## The ask

The first piece of the GIFTNET Terminal: a family status board for the living room TV. Design background: tw-34ny (xmas-big-screen), which stays on hold for the finale and games. Build only what is here.

### The human's words, 2026-12-18 (verbatim)

> for the first version, we could build just the leaderboard display. Then I'll go ahead and test that ahead of time. That will be something that I could optionally show before the finale, and that would kind of queue people in that the TV may be involved in the finale.

> Let's build that as the first thing that exists, and then show me what would be there. I think it would be the calendar, some indication of who's, like a list of the leaderboard, list of winners, current clues found. Anyway, just basically what's on the leaderboard, plus maybe some extra things that would be shared across people.

> It would look maybe a little different because it's not a specific person's leaderboard. Generally, the leaderboard should just have a slow poll live update, or we can just do the polling solution here that we have, and that would be a lot of fun. I think it could occasionally show a message from Rudy or Elf.

> I think this would be a great way to tee up the idea of the fact that we'll have the TV as part of this during the game, so I may turn it on at various times.

## What to build

**1. Terminal mode** (tw-34ny, "Putting a browser in Terminal mode")

- A button on the admin System screen: "Use this browser as the GIFTNET Terminal", with a confirmation saying it signs this browser out.
- In one step: make a random display-only pass (its own HttpOnly cookie for the xmas host, only its hash stored), end this browser's `sid` session and clear that cookie, and open `/terminal`. The pass works for reading the Terminal and nothing else. Other devices stay signed in.
- `/terminal` without a pass shows nothing useful. Getting back to admin is the normal sign-in page.
- The System screen says whether a Terminal is connected and can disconnect it.
- The same press asks for full screen and keeps the display awake, where the browser allows it.
- An admin can look at the same board in a normal tab without switching (a preview link).

**2. The status board**, full window, no input, no header or nav, GIFTNET look in the current theme and stage:

- days until Christmas and the calendar, each day showing how many of the family have finished it;
- the overall leaderboard, and today's puzzles with who has solved each ("winners");
- gifts registered: the family's progress bar and each person's count;
- clues: how many the family has found, who found the latest, and the text only of clues every family member already has;
- now and then, a typed-out line from Rudy or ELF. Rudy's come from the current stage's lines (System screen). ELF gets a few built-in lines (short, encouraging, no hints).

If it doesn't all fit at a readable size, rotate between two or three panels every 20 seconds or so. Nothing scrolls.

**3. Live updates:** the existing polling (`client-xmas/src/player/poll.ts`), every 10 seconds. If the server can't be reached, keep the last picture with a small mark, and recover by itself.

## Secrecy

The TV is in plain view of everyone. It must never receive a password, group, bonus or clue word, the text of a clue that some family member doesn't have yet, or any gift detail (what it is, whose it is). Check this on the server, with tests on the response.

Outside the games phase (Pre-launch, Present opening) it shows only the GIFTNET look, the countdown and the gift counts that are already public then.

## Not here

The Remote, scenes, the phones' page, roll call, scan steps and quizzes. Don't build a scene framework ahead of them.

## Done when

- Tests: the pass reads the Terminal only (admin and player routes refuse it), making one needs the admin, the old session stops working, disconnecting ends it, and the secrecy rules above.
- Checked in a browser at 1920x1080 and at an iPad's size in landscape, readable from across a room: large type, nothing cut off with a 5 percent margin. **Save screenshots and name them on this thread: the human asked to be shown what it looks like.**
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated. On dev and the preview; production needs the human's go.
