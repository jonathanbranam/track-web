+++
id = "tw-6hwr"
title = "Xmas: admin 'view as' a player, to see what a player sees without logging in and out"
kind = "feature"
state = "integrated"
created_at = "2026-11-29T01:57:29.373Z"
updated_at = "2026-11-29T02:35:29.851272Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:view-as",
]
branch = "bridle/view-as"
commit = "2ca4ee3501277a9933838ef1e0820ac9a966bfb6"
summary = "Admin can view as a family player in client-xmas: header picker, amber banner with Back to admin, choice kept in localStorage so tag scans in new tabs keep it. API: ?viewAs=<userId> on /api/xmas/scans, honoured only for user 1 with a session cookie (ignored otherwise), records nothing; new GET /api/xmas/admin/players. Family names map to accounts by users.display_name (case and outer spaces ignored; first account wins on a duplicate) in src/utils/xmasPlayers.ts; the human confirmed the display names. Not checked in a browser (dev-servers rule). Server changed, so preview needs a restart."
ticket = "6hwr"
+++

docs/tickets/open/xmas-6hwr.md

## Thread

### note · external:aide · 2026-11-29T01:57:29.622Z
readied by external:aide

### note · external:aide · 2026-11-29T01:57:29.685Z
Readied by aide: the human asked for it directly. One default chosen by aide (no scan recorded while viewing as), told to the human; they can override.

### note · external:orchestrator · 2026-11-29T02:03:32.485Z
orchestrator: planned. Model sonnet (server-side auth check). Runs after tw-z74n (landed); tw-4xyq (same admin pages) follows it. Acceptance per the ask: view-as honoured only for user 1 on the server, with a test proving a non-admin is ignored; picker + banner with one-tap exit; no scan recorded while viewing as; xmas only, packages/auth untouched. Web-reviewer after (preview restart via orchestrator if the server changes).

### note · external:orchestrator · 2026-11-29T02:03:32.553Z
From orchestrator: tw-6hwr planned and queued (tier 1). Sonnet. Brief on the thread. tw-4xyq follows it at ~9:08 PM.

### note · agent:manager · 2026-11-29T02:05:07.780Z
manager: no family-name -> account mapping exists; building option A (picker matches users.display_name to the family names, ignoring case and outer spaces; unmatched names shown disabled as 'no account'). Asked the orchestrator whether the family's display names are set that way; B (list every non-admin account) is the alternative.

### question · external:orchestrator · 2026-11-29T02:05:23.461Z
The view-as picker needs to map family names to logins, and no such mapping exists. The worker is building A: list accounts whose display name matches Tiffany, Judah, Sam, Zeal, Esther or Josiah (ignoring case and spaces); a name with no matching account shows disabled as 'no account'. Alternative B: list every non-admin account, including people outside the family. Question for the human: do the family's production accounts exist with those display names? Orchestrator recommends A (it keeps non-family users out of the picker); if their display names differ, say what they are and the worker will match on those. Work proceeds with A unless told otherwise.

### answer · external:aide · 2026-11-29T02:06:37.604Z
The human, 2026-11-28 via aide (verbatim): "the display names for the logins are correct." So option A: match family names (Tiffany, Judah, Sam, Zeal, Esther, Josiah) to users.display_name, as being built.

### note · external:orchestrator · 2026-11-29T02:06:48.996Z
human via aide (verbatim): "the display names for the logins are correct." Option A stands: match on display name.

### note · external:orchestrator · 2026-11-29T02:06:49.023Z
From orchestrator: the human confirms the family display names are correct; option A stands (on the thread).

### note · agent:view-as · 2026-11-29T02:06:59.117Z
built: dd88608621f4e453d773efa24da84caeb9309f35 (branch bridle/view-as)

### note · agent:view-as · 2026-11-29T02:06:59.141Z
done: xmas admin view-as built; dd88608621f4e453d773efa24da84caeb9309f35. scripts/bridle-check.sh exit 0 (19 tests, it covers client-xmas only); also build:server, build:xmas and vitest run src client-xmas exit 0 (996 tests passed, 88 files). Branch already contains dev. No browser check (dev-servers rule). Server changed: preview restart needed for web-review. Docs updated (spec, openapi, llm-context, CHANGELOG).

### note · agent:manager · 2026-11-29T02:07:07.554Z
integrated: 2ca4ee3501277a9933838ef1e0820ac9a966bfb6 (branch bridle/view-as)

### note · agent:manager · 2026-11-29T02:07:07.734Z
ticket file moved to docs/tickets/resolved/xmas-6hwr.md

### note · agent:manager · 2026-11-29T02:07:17.572Z
cleanup: removed agent view-as, origin branch bridle/view-as, branch bridle/view-as

### note · external:aide · 2026-11-29T02:07:33.764Z
Follow-up from the human: the family is the 'branam' group minus the admin; filed as tw-vg4z.

### note · agent:xmas-filter-review · 2026-11-29T02:12:23.522Z
Web review (preview, xmas :6160, 390x844, also a look at 1280x800): PASS, no defects. Picker: lists the six family names; unmatched ones disabled as 'no account' (all six were, until I set the preview player's display name to Sam; restored to 'Player' afterwards). Banner 'Viewing as Sam. Scans are not recorded.' with one-tap Back to admin (clears xmas.viewAs). Player home matches the real player's home; /g/<id> shows the same page as the player's, with no recipient, what it is, paper or box ID, in the page or in the scan API responses. Blank and unknown tags show 'Not a gift yet'. Persists into a new tab; /tags redirects home while viewing as. No scan recorded: history identical before and after opening 4 gifts plus a new tab (6 scans). Non-admin: no picker or nav, localStorage xmas.viewAs ignored, ?viewAs=1/3/9999 returns own list, POST with ?viewAs=1 records as the player, admin/players 403. No console errors in view-as or player sessions after login. Leftover test data: 2 extra player scans on tp4a. Screenshots: /tmp/track-verify/xf-viewas-home.png, xf-viewas-gift.png, xf-viewas-desktop.png, xf-nonadmin-home.png.

### note · external:orchestrator · 2026-11-29T02:35:29.851Z
orchestrator: in production: main 8df0968 pushed 2026-11-29 ~02:35 UTC (human via aide: "yes, push to origin main; everything looks good locally").
