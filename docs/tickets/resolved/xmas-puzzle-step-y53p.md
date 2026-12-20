---
id: tw-y53p
title: "Xmas finale: a puzzle step, solved by a typed code, a scan or the admin"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: [tw-cr6w]
related: []
resolved: 2026-12-20T13:53:05Z
---

## The ask

A step in the finale that is a real-world, escape-room puzzle rather than a digital game. The TV shows the clue, the family works in the room, and the step is solved by a code typed on a phone, by a scan, or by the human's button. New kind in the finale's list (tw-34ny), on the Remote and phones' page of tw-cr6w.

**Design being agreed with the human.** Don't ready it without their go.

### The human's words, 2026-12-18 (verbatim)

> The GiftNet terminal is not only for games, it's also for puzzles. [...] We're going to alternate between something that might be a digital game, like the ones we've described here, and something that is purely like an escape room-type puzzle.

> it would be something like showing a clue or hints or something. What's actually happening is the players are doing something, potentially unrelated to the digital system that's happening. The way that moves on would either be:
> - I click a button that says they've solved it.
> - Preferably, the players have an interaction that says they've solved it, and that would be something like, again, typing a code or a word into the site, or it would be scanning something.

> Anything we can't automate, then I would have to be involved, and I would be clicking, like, "Yes, they did it."

> This is where we would also use the padlocks if we're locking things. They might have to solve a number of puzzles or clues to be able to figure out the code for the padlock, and then that would unlock something. That would either lead to another clue, provide clues that would lead to another puzzle, or it could interact with the digital system again and give a code that could be entered.

> At least one more thing we're going to be building as part of this is the users being able to enter codes or passwords somewhere, and it could be a terminal. [...] when you think you've solved something, you look in one of the decks, and then you have to match, essentially, a picture of the puzzle you're on and a card number [...] they would have some digital way to say, "I'm trying to solve this puzzle Q, whatever we'll call it. We'll give it a better name than that, but I'm trying to solve puzzle Q, and I think the solution is Apple or whatever." They should be able to do that and then type in an answer

How the board game does it: `docs/xmas/exit-the-game.md`.

The rest is the advisor's proposal.

## The step

Settings, through the admin API like any other game: a title, the text the TV shows, and **one or more puzzles**, all open while the step runs. Several puzzles let the family split up. The step is solved when all of them are.

Each puzzle has:

- **A symbol**, from a fixed set of simple Christmas shapes with a name (Star, Bell, Candle, Tree, Stocking, Snowflake, Holly, Sleigh...). The human draws or sticks the same symbol on the paper, box or padlock it belongs to. It is the "puzzle Q" of the human's words.
- A clue text for the TV and phones (may be empty: everything is in the room).
- **How it is solved:** a code or word (with other accepted spellings), a scan of an item (a tag, same rules as tw-uxsn), or neither. The human's button on the Remote always works too.
- What the family sees when it is solved (may be empty): "Open the red box", the next clue, a padlock's number.
- Hints in order, shown one at a time from the Remote.

**Padlocks** need nothing special: a solved puzzle can give the padlock's number, or the locked box can hold a code to type or a tag to scan.

## Entering an answer

On the phones' page, styled as a GIFTNET terminal prompt: pick the symbol (skipped when one puzzle is open), type the answer, send. Compared as typed steps are today (ignoring case, spaces and punctuation).

- Right: solved for the whole family, shown on the TV with who solved it.
- Wrong: that phone says so, and the TV may show a short jeer from Rudy without the answer that was tried. After a wrong answer that phone waits 5 seconds. No other penalty.
- The Remote shows every attempt, so the human can see how close they are.

## On the TV

The step's text, the symbols (dark until solved), the clue and hints shown so far, and what each solved puzzle gave. It stays readable across a room.

## Secrecy

Answers, hints not shown, and what a solved puzzle gives are never in a TV or player response before their time.

## Done when

- Tests: one puzzle and several; each way of solving; a wrong answer and the wait; two people solving at once; hints in order; the kind used many times in one list; the secrecy rules.
- Checked in a browser at TV and phone sizes and on the Remote, screenshots saved and named on this thread for the human.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated. On dev and the preview; production needs the human's go.
