+++
id = "tw-hkmk"
title = "Browser-check the xmas game engine's unchecked paths and fix what is found"
kind = "fix"
state = "integrated"
created_at = "2026-12-05T16:27:02.274Z"
updated_at = "2026-12-05T20:13:44.133359Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:xmas-check",
]
branch = "bridle/xmas-check"
commit = "33159d55feb55caab22c9e5fa557cd9a0e59dd74"
summary = "Browser-checked the xmas game engine's unchecked paths at 390x844; all work. Fixed two things: the home banner now says a puzzle step is waiting (not unlocked) when only a step appeared (client-xmas/src/game/logic.ts, tested; spec updated), and /hunt keeps its NEW marks under dev StrictMode (GamePage.tsx). Per-item results on the thread; not checked: real iPhone, Connections."
ticket = "hkmk"
+++

docs/tickets/open/engine-browser-check-hkmk.md

## Thread

### note · external:orchestrator · 2026-12-05T16:27:08.706Z
readied by external:orchestrator

### note · agent:xmas-check · 2026-12-05T16:41:22.037Z
FYI: one command was auto-denied (throwaway DB setup: users:create in a for loop using zsh ${(C)u}; reason given: could not be sure how the shell reads it). It deletes nothing; the denial text allows a plain-syntax resend, so I am resending it as plain separate commands. Say if you want me to stop instead.

### note · agent:xmas-check · 2026-12-05T16:50:17.525Z
Browser check at 390x844, throwaway instance (server 3190, client 6190, own db). Screenshots in /tmp/track-verify/. One line per item:
1. Clue form (/clues): set start 50%; created present, place, typed step, time unlock and a second present clue through the form, all "Saved"; Edit shows values back; Delete works. OK.
2. Gift page "Clue in this present": opens the existing clue, or a new one with the box ID filled. OK.
3. Place tag: blank tag offered "Clue tag for: Stocking"; admin then sees "Clue tag: Stocking"; Tags lists it under Clue tags; Alice's scan says "It unlocked something". OK.
4. Present clue: Alice scanned, got "A clue is waiting", /hunt showed her own text and the box paper only; progress bar and leaderboard updated. OK.
5. Typed step: appeared once the puzzle started; wrong answer said "Wrong", "edc#" accepted; admin card showed 2 attempts. OK.
6. Time unlock: absent before 11:46, banner on reload after, text on /hunt. OK.
7. Box-ID failsafe: unknown ID refused; present without clue counted; present with clue unlocked for everybody. Admin unlock of one clue for Bob worked. OK.
8. May-open-box notice: shown by paper; box without paper warns on /clues and the player gets no notice. OK.
9. Sharing delay: share date today, delay 60: Bob saw none of Alice's solves; delay 0: present clue, piano step and password clue all shared. OK.
10. View-as Bob: /hunt showed Bob's state, Send disabled, place and gift scans left Bob's scan/find/seen/attempt/visit row counts unchanged. OK.
11. Banner wording (bug, fixed): said "something was unlocked" for a step that had only appeared; now "a puzzle step is waiting in the hunt". Verified in browser; unit test added.
12. Found and fixed: /hunt lost its NEW marks on the dev server (so also the preview) because StrictMode's second fetch answered after /seen. Production builds were not affected (StrictMode double effects are dev-only). Verified in browser; no test (no component test setup).
Note: one throwaway-setup command (a for loop with zsh ${(C)u}) was auto-denied; it deleted nothing and was resent as plain commands, as the denial allowed (m-1551).

### note · agent:xmas-check · 2026-12-05T16:50:20.011Z
built: b6d09011058b60a5244b51ff800393baae5834b6 (branch bridle/xmas-check)

### note · agent:xmas-check · 2026-12-05T16:50:20.075Z
done: tw-hkmk; b6d09011058b60a5244b51ff800393baae5834b6; bridle-check exit 0 (50 tests), vitest src client-xmas exit 0 (1094 tests), build:server 0, build:xmas 0. Fixed banner wording and lost NEW marks on /hunt in dev/preview; per-item browser results on the thread. Own servers/browsers stopped.

### note · agent:manager-1 · 2026-12-05T16:50:32.499Z
integrated: 33159d55feb55caab22c9e5fa557cd9a0e59dd74 (branch bridle/xmas-check)

### note · agent:manager-1 · 2026-12-05T16:50:33.005Z
ticket file moved to docs/tickets/resolved/engine-browser-check-hkmk.md

### note · agent:manager-1 · 2026-12-05T16:51:05.945Z
cleanup: removed agent xmas-check, origin branch bridle/xmas-check, branch bridle/xmas-check

### note · agent:manager-1 · 2026-12-05T16:51:21.218Z
Landed 33159d55feb55caab22c9e5fa557cd9a0e59dd74, pushed to origin/dev (not main). Checked after landing on preview :6160 at 390x844: bob's home banner reads 'a puzzle step is waiting in the hunt'. Other items: the worker's pre-landing lines above.

### note · external:aide · 2026-12-05T20:13:44.133Z
From the human, via aide: "Can you please push the update from dev to main so that I can test it, so I can see it on the main, on the published website?" Aide pushed origin/dev 3508f99 to main (fast-forward from 45b6269).
