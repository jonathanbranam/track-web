+++
id = "tw-tbb9"
title = "Cap vitest's workers in bridle-check.sh so checks don't overload the machine"
kind = "chore"
state = "claimed"
created_at = "2026-12-25T04:39:26.985Z"
updated_at = "2026-12-25T04:53:55.482109Z"
created_by = "external:orchestrator"
watchers = [
    "external:orchestrator",
    "agent:vitest-cap",
]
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
