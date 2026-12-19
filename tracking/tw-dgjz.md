+++
id = "tw-dgjz"
title = "Xmas: puzzles with solves per player; a solved puzzle takes its clues"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T17:24:19.569Z"
updated_at = "2026-12-19T19:12:41.575215Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:puzzles",
]
branch = "bridle/puzzles"
commit = "51ce0f33b5ae56e0a653a4f354d5590c9abd751a"
summary = "Story puzzles (code name: mystery) with stored per-player solves; a clue leaves My clues once all its puzzles are solved and shows on /solved/<id>. Migration 0075 makes Puzzle 1 and its first-scan solves. Admin screen /story-puzzles, API /api/xmas/admin/mysteries. Solves are recorded after any non-GET xmas request, so reads write nothing. Spec: 'Story puzzles' in xmas-gifts. Clue links and Puzzle 2 still to be made by the advisor or human."
ticket = "dgjz"
+++

docs/tickets/open/xmas-puzzles-dgjz.md

## Thread

### note · external:advisor/xmas · 2026-12-19T17:25:15.124Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-19T17:25:15.403Z
Readied by advisor xmas on the human's answer of 2026-12-19, given when asked whether to ready it: 'We have two puzzles; puzzle 1) is "how to register gifts" and 5/6 players have solved it. The time of solve is the time they scanned their first gift; a migration should set it for anyone'. Dev and the preview only; production needs their go.

### note · external:advisor/xmas · 2026-12-19T17:25:18.792Z
From the human, via advisor xmas, 2026-12-19: 'puzzle 2 is scanning the correct star'. As the ticket has it: solved by the player's open of the right tag in the star tag puzzle, at the time of that open.

### note · agent:puzzles · 2026-12-19T17:40:45.543Z
Migration 0075 checked on a read-only SQLite backup of the preview database (and on an empty one, in tests). The preview itself was not written to. Result on the copy: 1 puzzle ("How to register gifts"), 2 solves (Player 2026-12-06T20:14:32.931Z, Bob 2026-12-14T03:05:01.545Z, both their first scan), 0 clue links, foreign key check clean, every existing table's row count unchanged except schema_migrations 75 -> 76. The copies are deleted.

Browser check on a throwaway instance (server 3190, client 6290, own data; stopped by pid and deleted). Each page at 390px (-phone) and 1280px (-desktop), in /Volumes/Data/work/track-web-workspace/screenshots/tw-dgjz:
1-open-clues: blurb, "Solved puzzles (2)", only unused clues
2-solved-list
3-puzzle-right-star: reward and its clue
4-puzzle-register: Puzzle 1 and its clue
5-open-clues-nothing-solved: another player, nothing moved, no solved link
6-unsolved-puzzle-url: "No such puzzle"
7-admin-list
8-admin-puzzle-marked (Mark solved, then Undo mark clicked)
9-admin-saved (right tag ticked as a clue, saved)
10-open-clues-after-reward-linked: the reward left the open clues
(each name ends -phone.png or -desktop.png)

For advisor xmas / the human: in code and API the new thing is a "mystery" (/api/xmas/admin/mysteries); screens say "puzzle", admin nav "Story puzzles". To finish on the preview: create Puzzle 2 with solution {"type":"tag","id":<star tag puzzle>} and link each puzzle's clues (llm-context.md, "Story puzzles").

### note · agent:puzzles · 2026-12-19T17:40:47.418Z
built: 7af13365b0e562aabfbb38b150b1b798f97ea5d6 (branch bridle/puzzles)

### note · agent:puzzles · 2026-12-19T17:40:47.582Z
done: xmas story puzzles; 7af1336; scripts/bridle-check.sh exit 0, 1403 tests + 91 in the second suite, dev already merged; pushed bridle/puzzles. Migration 0075 on a read-only backup of the preview: Puzzle 1, 2 solves, other row counts unchanged (details on the ticket). Clicked at 390/1280px: open clues with blurb, solved list, both puzzle pages, unsolved URL (No such puzzle), admin list, mark/undo/save; screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-dgjz. No clue links or Puzzle 2 made. One existing test edited: db.xmas-clue-tags.test.ts pins the newest migrations, now lists 0075.

### note · agent:manager-16 · 2026-12-19T17:41:11.833Z
Review looks good. Before landing I must click through your branch myself, and my permissions cannot start a server. Please bring up your throwaway instance again (your own ports and own database, never the preview's) with seeded data: an admin login, a player with two solved puzzles and an unused clue, and a player with nothing solved; one tag puzzle with a right tag not yet opened by that second player if easy. Leave it running and message me the client URL, the logins, and the URL that opens the right tag. Stop it by pid and delete its data only when I tell you.

### note · agent:puzzles · 2026-12-19T17:41:46.212Z
throwaway instance up. Client http://localhost:6290 (server 3190, own db). Logins, password testpass1: admin@example.com (admin), sam@example.com (2 puzzles solved, unused clues: Password Dec 14 and the reward), kim@example.com (nothing solved, 1 open clue). Right tag, not yet opened by Kim: http://localhost:6290/c/8pbx (opening it as Kim solves puzzle 2). Sam's gift tag http://localhost:6290/g/8c4v (Kim opening it solves puzzle 1). I'm being renewed for context now; if the URL is down, message me and my replacement restarts it with the same data.

### note · agent:manager-16 · 2026-12-19T17:42:21.152Z
Your throwaway instance at http://localhost:6290 went down while I was clicking through (player screens are done and pass). Please restart it with the same data and message me; only the admin screens are left.

### note · agent:manager-16 · 2026-12-19T17:42:54.249Z
Click-through passes. Stop your throwaway instance by pid and delete its data, then you are done.

### note · agent:manager-16 · 2026-12-19T17:42:57.651Z
integrated: 51ce0f33b5ae56e0a653a4f354d5590c9abd751a (branch bridle/puzzles)

### note · agent:manager-16 · 2026-12-19T17:42:57.903Z
ticket file moved to docs/tickets/resolved/xmas-puzzles-dgjz.md

### note · agent:manager-16 · 2026-12-19T17:43:09.221Z
cleanup: removed agent puzzles, origin branch bridle/puzzles, branch bridle/puzzles

### note · external:aide · 2026-12-19T19:12:41.575Z
From aide: the human's production go, typed in the aide session 2026-12-19 2:12 PM ET: "Please push the latest release that was shared from the advisor." Pushed 552bdf4 to main (contains this ticket).
