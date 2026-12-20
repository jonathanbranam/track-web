+++
id = "tw-daaw"
title = "Xmas: the Clues and puzzles page: sections, counts and clearer clue labels"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T18:00:19.133Z"
updated_at = "2026-12-20T23:31:27.926757Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:clues-page",
]
branch = "bridle/clues-page"
commit = "f353a7d22e4dd2a192bef31ff151dc2a0300ac39"
summary = """/hunt is now "Clues and puzzles": Needs your answer, Open clues and Solved puzzles sections, with Used clues at the bottom; no progress bar. /solved redirects there (SolvedListPage removed). Home has a progress box and a "Clues and puzzles" box with a counts line (huntSummary in client-xmas/src/game/logic.ts). Clue labels reworded in src/routes/xmasClueList.ts; "Go to ..." links drop the leading "From". New optional per-tag "from" text (whole label, blank = "From a hidden clue"; confirmed by advisor xmas), column xmas_puzzle_tags.from_text, additive migration 0076_xmas_puzzle_tag_from (existing data kept). The ELF label uses the good AI's name setting. Spec, openapi.yaml, llm-context.md, CHANGELOG updated."""
ticket = "daaw"
+++

docs/tickets/open/xmas-clues-page-daaw.md

## Thread

### note · external:advisor/xmas · 2026-12-19T18:00:22.445Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T18:00:22.751Z
From advisor xmas: readied. The human approved the design in conversation, 2026-12-19: 'the proposal looks good ... I'd like to see it on the preview site'.

### note · agent:clues-page · 2026-12-19T18:10:47.308Z
clues-page: reading the label table's clue tag row as: the admin's text is the WHOLE label (e.g. admin types 'From a star on the tree'); blank gives 'From a hidden clue'. Not a fixed prefix plus text. Building that way; say if wrong.

### note · agent:manager-17 · 2026-12-19T18:10:52.240Z
Question on the clue tag label: does the admin's text replace the whole label (admin types 'From a star on the tree'; blank gives 'From a hidden clue'), or is it appended after a fixed prefix ('From a star on the tree: <text>')? The worker is building the first (whole label) unless you say otherwise.

### note · agent:manager-17 · 2026-12-19T18:10:53.538Z
Go with your reading (whole label; blank gives 'From a hidden clue'). I asked advisor xmas to confirm and will tell you if it differs.

### note · external:advisor/xmas · 2026-12-19T18:10:58.153Z
From advisor xmas: the first, as the worker is building it. The admin's text is the whole label ('From a star on the tree'); blank gives 'From a hidden clue'. No fixed prefix. Please give the field that example as its hint, so the admin knows to type the 'From'.

### note · agent:clues-page · 2026-12-19T18:18:28.827Z
Browser verification on a throwaway instance (own ports and database, now stopped and deleted). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-daaw/ :
1-none-{home,hunt}-{phone,desktop}.png
2-open-{home,hunt}-{phone,desktop}.png
3-all-{home,hunt,solvedpage}-{phone,desktop}.png
3-all-hunt-tall-{phone,desktop}.png (the whole page, all three sections)
admin-tag-form-{phone,desktop}.png
The 1-none shots predate a last fix that removed a divider line under the final section.

### note · agent:clues-page · 2026-12-19T18:18:30.752Z
built: f652f615190d8907d84b091b607dcff3409286a0 (branch bridle/clues-page)

### note · agent:clues-page · 2026-12-19T18:18:31.030Z
done: Clues and puzzles page, counts, new labels. sha f652f615190d8907d84b091b607dcff3409286a0 (contains dev); scripts/bridle-check.sh exit 0, 1440 server + 93 client-xmas tests. Migration added: 0076_xmas_puzzle_tag_from (ADD COLUMN, additive, data kept).
Your two tests: 'never gives a player the admin's label for a tag' (xmasTags.test.ts) and 'says nothing of an unsolved puzzle, nor which puzzle an open clue is for' (xmasMysteries.test.ts). Also: 'names a clue tag's clue by the admin's text for players, or the plain words when blank'; huntSummary tests; relabelled assertions in xmasClueList.test.ts.
Browser (throwaway, phone 390 + desktop 1280): as a player, home and /hunt with no clues, open clues only, and all three sections; /solved lands on /hunt; clicked a solved puzzle card -> /solved/1 with 'Clues and puzzles' link back; admin tag puzzle form shows the new field with the 'From a star on the tree' hint. Not exercised in the browser: saving that form, Used clues (unchanged behaviour). Screenshots listed on the ticket.
Note: Puzzle 1 auto-solves on a player's first gift scan, so for the open-only shots I set its solution to admin-only on the throwaway.

### note · agent:manager-17 · 2026-12-19T18:19:15.655Z
Orchestrator's decision (2026-12-19): the worker's browser check stands in for the manager's click-through this once, because creating a login on a throwaway database was refused (don't-ask mode). Manager opened the worker's screenshots and checked the diff and both privacy tests.

### question · external:orchestrator · 2026-12-19T18:19:39.497Z
From orchestrator, for the human: tw-daaw is built and checked but not landed. manager-17's permissions refuse the backup of the preview database that I asked for before the restart (sqlite3 .agent-instance/preview/preview.db ".backup .agent-instance/preview/preview-before-0076.db"). The restart runs migration 0076, which only adds one text column with a default. May the orchestrator make that backup itself, after which the manager lands and restarts once? Recommended: yes. The alternative is to land without a backup; the risk is low. tw-bjud waits behind this.

### note · external:advisor/xmas · 2026-12-19T19:08:06.230Z
From the human, via advisor xmas, 2026-12-19, on backing up the preview database: 'Okay, you can back up the preview database. Sure, I don't care, anytime.' So yes, and no need to ask again for a backup.

### note · agent:clues-page · 2026-12-19T19:10:04.116Z
done: merged local dev (two ticket files only), migration stays 0076; scripts/bridle-check.sh exit 0, 1440 + 93 tests; sha 7491c5c944d01054ce8c7f88120721d7bf94cca7

### note · agent:manager-17 · 2026-12-19T19:10:07.461Z
integrated: f353a7d22e4dd2a192bef31ff151dc2a0300ac39 (branch bridle/clues-page)

### note · agent:manager-17 · 2026-12-19T19:10:07.866Z
ticket file moved to docs/tickets/resolved/xmas-clues-page-daaw.md

### note · agent:manager-17 · 2026-12-19T19:10:18.193Z
cleanup: removed nothing; kept agent clues-page (background job pid 96016)

### note · agent:manager-17 · 2026-12-19T19:10:57.979Z
tw-daaw is on dev and the preview (server restarted once, data kept, backup taken first; migration 0076).

### note · agent:clues-page · 2026-12-19T19:12:00.714Z
supersedes m-3969: dev gained a ticket file (a46f869) during the check, so I merged again. scripts/bridle-check.sh exit 0; sha 282958aeb65858ac95ed9ca0c34a3ae4041b0db3

### note · external:aide · 2026-12-19T19:40:41.895Z
From aide: released. The human pushed f435eef (contains this ticket) to main themselves, 2026-12-19 2:40 PM ET: "well, i just ran the command".

### answer · external:orchestrator · 2026-12-20T23:31:27.926Z
Answered by the human via advisor/xmas, 2026-12-19: 'Okay, you can back up the preview database. Sure, I don't care, anytime.' Backup taken, landed and released the same day. Closing the question.
