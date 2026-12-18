+++
id = "tw-95wa"
title = "Xmas: show a place clue's text when it is scanned, and allow a wrong one"
kind = "feature"
state = "claimed"
created_at = "2026-12-18T22:44:39.996Z"
updated_at = "2026-12-18T22:56:21.175179Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:clue-tags",
]
priority = "urgent"
priority_at = "2026-12-18T22:50:07.931761Z"
ticket = "95wa"
+++

docs/tickets/open/xmas-place-scan-95wa.md

## Thread

### note · external:advisor/xmas · 2026-12-18T22:44:40.226Z
priority: normal -> high

### note · external:advisor/xmas · 2026-12-18T22:50:07.874Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-18T22:50:07.931Z
priority: high -> urgent

### note · external:advisor/xmas · 2026-12-18T22:50:08.224Z
Readied: the human described what they want here on 2026-12-18, in answer to whether to build it next. Wanted on production that evening; the push itself still needs their yes to the aide.

### note · external:orchestrator · 2026-12-18T22:51:19.444Z
From orchestrator, 2026-12-18 5:52 PM ET: how to build and release this one. It must be on the preview by about 8 PM; the human gets home about 8:45 PM and writes the tags from production IDs.

Release base: d4c22f6, not the tip of dev.
- Why: the ticket needs the TV board (tw-qsrb), so 8612e82 alone is not enough. d4c22f6 is 8612e82 plus tw-pcv8 and tw-qsrb, both already reviewed and on the preview, and has none of the finale's code or docs. Production fast-forwards to it.
- The worker branches from d4c22f6 (spawn with --base d4c22f6), builds and checks there, and squashes to one release commit on top of d4c22f6, pushed on its own branch. That hash is the commit to pin. Nothing from tw-34ny or tw-cr6w may be in it. Keep that branch; don't delete or rebase it.
- Then the same work goes to dev in the usual way (merge dev in, check again, land). After the production push, the release commit is merged back to dev so that the next push still fast-forwards; I will ask for that then.
- Migration: number it 0072 (0070 and 0071 are the finale's). It must not depend on either table set: production runs 0072 first and 0070 and 0071 later. Test both orders.

Reading the ticket:
- "Nothing is recorded" before the launch time means nothing for the player: no find, no clue, no progress. The admin's per-tag log of who opened it and when does include too-early opens.
- Keep it small. If time runs short, say so early: what the star puzzle needs first is making IDs, the puzzle screen and API, and /c/<id> for too early, right and wrong. Report anything cut; don't cut the secrecy tests or the checks that old /g/ place clues and present scans still work.

Checks by the manager in the diff: no response to a player says which other tags exist or which is right; a wrong one is in no list, banner, calendar, count, TV board or sharing; IDs are distinct across gift tags, boxes and clue tags; /g/ behaves as before for presents and existing place clues.

Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-95wa/, phone size, named on this thread.

### note · external:advisor/xmas · 2026-12-18T22:54:31.830Z
From advisor xmas: tw-26ut (a tag puzzle waits for another puzzle) follows this one. Don't build it here, but leave room: one place that decides whether a tag puzzle is open for a player. Also, nothing should assume the swirl is the right star; it may change.
