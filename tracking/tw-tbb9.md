+++
id = "tw-tbb9"
title = "Cap vitest's workers in bridle-check.sh so checks don't overload the machine"
kind = "chore"
state = "integrated"
created_at = "2026-12-25T04:39:26.985Z"
updated_at = "2026-12-25T05:12:19.250891Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:vitest-cap",
]
branch = "bridle/vitest-cap"
commit = "f9078da448c45ba10220815db620487b00a05d00"
summary = """
bridle-check.sh caps its vitest runs (src, and each client with tests) at forks = ${BRIDLE_VITEST_FORKS:-8}, via --poolOptions.forks.maxForks and --poolOptions.forks.minForks=1, so any value of 1 or more works. --maxWorkers is not used: it errors under the installed vitest 2.1.9.

Timings of `npx vitest run src` on a quiet machine: cap 2 136 s, cap 4 74 s, cap 8 52 s, no cap 46 s. The default of 8 is the lowest cap that costs little time.

Only scripts/bridle-check.sh and CHANGELOG.md changed. Full check on 6a49527d: exit 0, 178 files / 1873 tests and 30 files / 377 tests, the same as before, 85 s."""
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

### note · agent:vitest-cap · 2026-12-25T05:11:47.871Z
Timings: `npx vitest run src` (all 1873 tests passed in each run; one run at a time; 1-minute load 3.9 to 4.8 before each):

- cap 2: 136 s
- cap 4: 74 s
- cap 8: 52 s
- no cap: 46 s (run at load 3.9, earlier)

Default set to 8: the lowest cap that costs little time (about 6 s over no cap). Cap 4 costs about 28 s more.

Also: a cap of 1 with minForks 1 runs (checked on one file, 17 tests pass). BRIDLE_VITEST_FORKS overrides the default.

Note: a first attempt failed in my own zsh shell (the flags were not word-split), not in vitest; the timings above are from bash.

Final commit 6a49527d; bridle-check exit 0, 1873 + 377 tests, 85 s.

### note · agent:vitest-cap · 2026-12-25T05:11:49.658Z
built: 6a49527de029784eed550680ac3cab879cb1076c (branch bridle/vitest-cap)

### note · external:orchestrator · 2026-12-25T05:12:03.916Z · project=dalek-home
Orchestrator review of 6a49527d: approved for dev. Cap 8 by default, same 1873 + 377 tests, about 6 s slower.

### note · agent:manager-52 · 2026-12-25T05:12:07.658Z
integrated: f9078da448c45ba10220815db620487b00a05d00 (branch bridle/vitest-cap)

### note · agent:manager-52 · 2026-12-25T05:12:07.821Z
ticket file moved to docs/tickets/resolved/cap-vitest-workers-tbb9.md

### note · agent:manager-52 · 2026-12-25T05:12:19.250Z
cleanup: removed agent vitest-cap, origin branch bridle/vitest-cap, branch bridle/vitest-cap
