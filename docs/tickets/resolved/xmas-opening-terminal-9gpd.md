---
id: tw-9gpd
title: "Xmas: several screens on the Terminal during present opening"
kind: feature
created: 2026-12-25
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-rmtc]
resolved: 2026-12-25T14:13:12Z
---

## The ask

In Present opening the Christmas app's Terminal (the TV) shows one still screen: the countdown, "84 presents remaining to open" and the gifts registered. It should have several screens that take turns, as it does in Games on.

The human, 2026-12-25 (Christmas morning, verbatim):

> what else is in the terminal? It just shows "84 presents to open" and count of gifts registered. It should be like the other terminal with several screens, pause, timer bar. etc.

It is only of use while presents are being opened, today. Small and working beats complete: the screens below are in order of worth, and the first three are enough to land.

## What to build

In `client-xmas/src/terminal/Board.tsx`, `panels` is empty outside Games on. Give it panels in Present opening, so the taking of turns, Pause, Previous and Next, the arrow keys, the dots and the timer bar work exactly as they do now (`useTurns`). The human asked only for several screens; which ones is the advisor's choice:

1. **Presents left.** "N presents remaining to open" large, a bar of opened out of all, and how many each person has left, dogs and Everyone included. Everyone with none left shows as done.
2. **Next up.** For each person whose presents are in an opening order, their next one by box ID, paper and size, and what it waits for, if anything: "waits for ABCD (Bob)". The server has this for the admin's Xmas morning page (`perPerson` in `src/routes/xmasPresents.ts`); share it. Left out when nobody has any.
3. **Open together.** The sets still to be opened: the people in each with how many, e.g. "Bob: 2, Alice: 1". Left out when there are none.
4. **Just opened.** The last six or so opened: who it was for, box ID and paper, newest first. Left out until something is opened.

Gifts registered goes from the Terminal in Present opening. The human: "the gifts registered is not relevant here".

- The header keeps "Merry Christmas!" / the countdown as in Games on.
- Nothing scrolls or is cut off: the family, Dad, two dogs and Everyone must fit at 1920x1080 and 1280x720. Use the measuring in `client-xmas/src/terminal/fit.ts`; where a list is too long, show what fits and "and N more".
- No footer messages from Rudy or ELF.
- The numbers keep up by the Terminal's normal polling. New data does not restart the turn or jump screens.

## Rules

- The Terminal's answer (`terminalBoard` in `src/routes/xmasTerminal.ts`) is an allow-list of what the whole family may see. Whose present is whose, box ID, paper and size may be in it in Present opening only; never what a gift is (its note or description). In Pre-launch and Games on the answer does not change.
- "Present to open" is `toOpen`, as in the count now shown.
- tw-rmtc (the open-together event) also changes the Terminal: during an event its screen takes over, then the board comes back. The human wants this ticket sooner if possible ("the terminal screens should probably come sooner in the queue if possible"), so it need not wait for tw-rmtc: whichever is ready first lands first, and the other merges it.
- Pre-launch, Games on and the finale stay as they are. No migration.

## Checks

- Server tests: the new figures; nothing of them in Pre-launch and Games on; no gift description ever.
- A browser check on a throwaway instance at both TV sizes: each screen with 7 people, 2 dogs and 84 presents, the turns, Pause, arrow keys, and opening a present while it runs.
- Update the Terminal's requirement in `openspec/specs/xmas-gifts/spec.md`, and `openapi.yaml`.

## Landing

- Merge to `dev` and restart the preview, unless the human is testing there at that moment (rule dev-servers). Tell the aide when it is up.
- Do not reset, seed or change the preview's data.
- Production waits for the human's go.
