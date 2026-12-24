---
id: tw-xvre
title: "Finale: basic sounds on the TV at every screen change"
kind: feature
created: 2026-12-24
created_by: external:advisor/xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-24T21:03:42Z
---

## The ask

Wanted for the finale tonight, Christmas Eve 12/24. Build the most basic version that works; a small thing done in time beats a full one.

The human, 2026-12-24, to advisor xmas:

> can we add some simple sounds to the xmas.branam.us finale site?

> agree, let's add a ticket for the most basic solution for some sounds here. I would generally like sounds of some kind whenever the screen changes to get everyone's attention. Every change in display and between steps, etc. If you can generate some white noise when the sound page is up and broken, great, then some better sounding harmonics as it is fixed. That is optional, but mostly some sense of sound when the players are interacting is the goal.

## Must have

1. **A sound at every change of the TV's screen during the finale**, loud and clear enough to make people look up. That means a change of what is shown, not every poll (the TV polls each second):
   - the finale begins, and each move to another step, between-steps screen, get-ready screen or game over;
   - a picture (a system's page) comes up, another replaces it, or the machine comes back;
   - a repair animation starts, and a story screen starts;
   - each phase of the test mode: playing, NO RESPONSE, self-test running, result;
   - each scene of the ending, except that the dark one is silent.
2. **A sound when a player does something the TV shows**: a wrong answer (a new `jeer.n`), a solve, each played press in the test mode, a memory module scanned right.
3. **A few different sounds, not one for all**: a neutral attention chime for a plain change, a happy one for a solve or repair, a low buzz for a wrong answer or NO RESPONSE. More than that is up to the worker.
4. **A "Turn on sound" button on the TV page.** Browsers block sound until the page is pressed, and today nobody ever presses the TV: it is paired from the phone. It shows while the finale is on and sound is blocked, plays a test sound when pressed, then goes away. It comes back after a reload if sound is blocked again. Small, in a corner, over nothing important: it must not move or cover a picture (paper is cut to match those).

## Optional: only if the rest is done and it is quick

- While the SOUND system's page is on the TV and SOUND is broken: quiet, continuous white noise or static.
- During SOUND's repair animation: the noise fades into pleasant harmonics (a chord that builds).
- The noise stops as soon as that page leaves the screen.

## How

- **TV only** (`/terminal`), nothing on the phones. The admin's preview tab may stay silent.
- **Made in code with Web Audio**, no audio files and no new package. `wake()` and `tone()` in `client-games/src/games/sinkhole-fair/SinkholeScene.ts` are a working example of about 30 lines.
- **Client only**, in `client-xmas/`: no server or API change. `finale/TvFinale.tsx` picks the screen; `finale/show.ts` runs the repair and story screens; `finale/Ending.tsx` and `finale/TestPlay.tsx` keep their own timing.
- **Suggested shape**: one pure function that gives the TV's current screen a key and says which sound a change of key gets, so it can be unit-tested, and one small module that plays sounds.
- What was already on the screen when the page opened makes no sound. One change makes one sound, also when several things change in the same poll.

## Must not break

- Sound is an extra: if Web Audio is missing, blocked or throws, the finale runs exactly as now, silently.
- No change to what is shown, or to any timing.

## Check

- Unit tests for which sound a change gets, that an unchanged poll gets none, and that the first screen gets none.
- `npm run build:xmas` and `npx vitest run client-xmas`.
- On a throwaway instance with the finale content, on the real `/terminal` page: press the button, then go through a step change, a picture on and off, a wrong answer, a solve with its repair animation and story screen, a failed test and the ending. No console errors, and the same run without pressing the button works as today.
- A worker can't hear it: say so in the summary. The human listens on the preview, and on the real TV and speakers, before the finale.

Production only on the human's go, which they have not given yet.
