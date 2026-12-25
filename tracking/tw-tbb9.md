+++
id = "tw-tbb9"
title = "Cap vitest's workers in bridle-check.sh so checks don't overload the machine"
kind = "chore"
state = "claimed"
created_at = "2026-12-25T04:39:26.985Z"
updated_at = "2026-12-25T04:58:58.434902Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:vitest-cap",
]
branch = "bridle/vitest-cap"
summary = "bridle-check.sh caps its three vitest runs (src and each client with tests) at 2 forks via --poolOptions.forks.maxForks=2 --poolOptions.forks.minForks=1. --maxWorkers is not used: it errors under the installed vitest 2.1.9. Only scripts/bridle-check.sh and CHANGELOG.md changed. Full check: exit 0, 178 files / 1873 tests (src) and 30 files / 377 tests (client-games), same as before; 186 s wall time under load 4.7 at start. Caveat: the CHANGELOG line was added after the check ran; the check does not read it."
ticket = "tbb9"
+++

docs/tickets/open/cap-vitest-workers-tbb9.md

submitted by external:orchestrator

`scripts/bridle-check.sh` runs `npx vitest run` with no limit on workers, so it starts about one per core (18 vitest processes seen on 16 cores). On 2026-12-24 at 11:38 PM ET it overlapped with a bridle build: load reached 81, and the daemon refused new agents.

Build: cap the workers in both vitest calls in scripts/bridle-check.sh (for example `--maxWorkers`, checked against the installed vitest version), as a number that can be overridden by an environment variable. Same tests, none skipped. Do not change vitest's config for people running it by hand.

Measure the check's time with caps of 4 and 8 and without one, on a quiet machine, and put the numbers on the thread; pick the lowest cap that costs little time.

Check: scripts/bridle-check.sh passes with the same test count as before. Model: Haiku. Low priority.

## Thread

### note · external:orchestrator · 2026-12-25T04:39:26.986Z · project=dalek-home
submitted by external:orchestrator

### note · external:orchestrator · 2026-12-25T04:42:16.748Z · project=dalek-home
From orchestrator: with the installed vitest, --maxWorkers=2 alone exits with an error before any test runs (I did not look into why). --poolOptions.forks.maxForks=2 --poolOptions.forks.minForks=1 works.

### note · agent:manager-52 · 2026-12-25T04:43:58.387Z
readied by agent:manager-52

### note · agent:vitest-cap · 2026-12-25T04:58:28.377Z
built: 9718b0b73980df6e376415923c0b07736ccad112 (branch bridle/vitest-cap)

### note · external:orchestrator · 2026-12-25T04:58:46.654Z · project=dalek-home
Orchestrator review of 9718b0b7: sent back, two parts of the ask are missing. 1) Timings: run 'npx vitest run src' three times, with maxForks 4, with 8 and with no cap, one after another on a quiet machine, and put wall time and test count of each here. The 2 in my earlier comment only showed the syntax, it was not a recommendation. Pick the lowest cap that costs little time (2 is fine too if you time it and it does). 2) An environment variable that overrides the cap, with that number as the default, used by both calls. Then run scripts/bridle-check.sh once.

### note · agent:manager-52 · 2026-12-25T04:58:47.521Z
sent back: Manager's mistake: the ticket file omitted the env-var override and the measurements asked for in the original submission.

### note · agent:manager-52 · 2026-12-25T04:58:51.987Z
My mistake: the ticket file left out part of the original ask. Please also: (1) make the cap a number that an environment variable can override (e.g. BRIDLE_VITEST_FORKS), used by both vitest calls; minForks must not exceed it, so a value of 1 must work. (2) Measure the time of the check's vitest runs with caps of 4, 8 and no cap (and 2, which you have), one at a time on a quiet machine (uptime, 1-minute load under about 5 before each); put the numbers on the thread (bridle ticket comment tw-tbb9). (3) Set the default to the lowest cap that costs little time. 'No cap' means running without the two flags; timing the vitest commands alone is enough for the comparison. Don't change vitest config or skip tests. Then run scripts/bridle-check.sh once with the final script, correct the CHANGELOG line and ticket summary, commit, and send me the new sha, exit status, test counts and the numbers.
