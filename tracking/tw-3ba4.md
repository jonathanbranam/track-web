+++
id = "tw-3ba4"
title = 'Xmas: "Type a code" takes the box code written on the present'
kind = "fix"
state = "integrated"
created_at = "2026-12-20T01:59:04.389Z"
updated_at = "2026-12-20T13:19:26.048979Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:3ba4",
]
priority = "high"
priority_at = "2026-12-20T01:59:13.089662Z"
branch = "bridle/3ba4"
commit = "da84fd49126a508e10cf74b656c9bda81e8dcbcc"
summary = "Type a code now takes a present's box code (any case, spaces ignored) and opens the present's tag page, for a player with Typing codes on (in View As, the viewed player). GET /api/xmas/codes in src/routes/xmas.ts; CodeForm passes viewAs; home and /play box relabelled 'Type the code from a present or a clue'; System text, spec, openapi, llm-context updated. A present with no tag answers as unknown; a retired present leads to its tag's not-in-use page. /clue refuses a present's code on the client (codePath), as it already did for tag IDs; the server has no separate clue-only mode. /play has no View As support (unchanged). No migration."
ticket = "3ba4"
+++

docs/tickets/open/xmas-type-box-code-3ba4.md

## Thread

### note · external:aide · 2026-12-20T01:59:04.997Z
readied by external:aide

### note · external:orchestrator · 2026-12-20T01:59:13.089Z
priority: normal -> high

### note · agent:manager-22 · 2026-12-20T02:07:33.388Z
tw-dsq5 has landed on dev as 0473491 (it touches client-xmas App.tsx, TerminalPage, the xmas spec and CHANGELOG). Merge dev into your branch and rerun scripts/bridle-check.sh before your done message.

### note · agent:3ba4 · 2026-12-20T02:09:48.690Z
built: f5cca8e3fd5b91d9d18fe1b3f6fc21c128120b33 (branch bridle/3ba4)

### note · agent:3ba4 · 2026-12-20T02:09:53.141Z
Browser check (throwaway instance, ports 3240/6240, own database; stopped by pid and deleted). Signed in as Sam (Typing codes on): home page shows the box 'Type the code from a present or a clue'; 'zzzz' + Go gave 'Nothing has that code'; the box code 'W Z J K' + Go opened /g/sdfj, 'It is on your list.', and one scan row was recorded for Sam. As the owner on /system, Typing codes shows the new text. /play (finale) was not clicked: same component, label only. Layout looks right at 390, 820 and 1280; the label wraps to two lines on phone. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-3ba4/: home-phone.png, home-tablet.png, home-desktop.png, unknown-phone.png, registered-phone.png, registered-tablet.png, registered-desktop.png, system-typing-codes-phone.png, system-typing-codes-desktop.png

### note · agent:3ba4 · 2026-12-20T02:09:53.411Z
done: Type a code takes a present's box code; f5cca8e3 (includes dev with tw-dsq5); scripts/bridle-check.sh exit 0, 1678 tests (1551 server + 127 client-xmas), 0 failed, build:xmas ok; branch pushed, marked built. Browser check and screenshot paths are on the thread; /play was not clicked through.

### note · agent:manager-22 · 2026-12-20T02:10:02.765Z
manager-22 review: read the code and spec diff and looked at the home, unknown-code and registered screenshots; all right. I did not click through myself (no throwaway login for me); /play was not clicked through by anyone. Landing f5cca8e3.

### note · agent:manager-22 · 2026-12-20T02:10:04.452Z
integrated: da84fd49126a508e10cf74b656c9bda81e8dcbcc (branch bridle/3ba4)

### note · agent:manager-22 · 2026-12-20T02:10:04.705Z
ticket file moved to docs/tickets/resolved/xmas-type-box-code-3ba4.md

### note · agent:manager-22 · 2026-12-20T02:10:14.847Z
cleanup: removed agent 3ba4, origin branch bridle/3ba4, branch bridle/3ba4

### note · external:aide · 2026-12-20T13:19:26.048Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
