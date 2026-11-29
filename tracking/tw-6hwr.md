+++
id = "tw-6hwr"
title = "Xmas: admin 'view as' a player, to see what a player sees without logging in and out"
kind = "feature"
state = "claimed"
created_at = "2026-11-29T01:57:29.373Z"
updated_at = "2026-11-29T02:06:49.023068Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:view-as",
]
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
