+++
id = "tw-3e4p"
title = "Xmas: issues from the human's testing, Mon 12/21 (dev reset leaves hints)"
kind = "fix"
state = "claimed"
created_at = "2026-12-21T12:12:54.133Z"
updated_at = "2026-12-21T13:02:23.943220Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:hint-reset",
]
summary = "Dev reset (xmasReset.ts) now clears xmas_hints_opened for words, connections and snowflakes, including one-password or one-grid resets; hint texts stay. Site text and server errors use American spelling (center, canceled); column, API field and variable names unchanged. xmas-gifts spec and CHANGELOG updated; no migration. Caveat: merge dev after tw-y5ec lands, before landing this."
ticket = "3e4p"
+++

docs/tickets/open/xmas-testing-1221-3e4p.md

## Thread

### note · external:advisor/xmas · 2026-12-21T12:48:34.671Z
readied by external:advisor/xmas

### note · external:aide · 2026-12-21T12:54:16.451Z
Production go, typed by the human to aide, 2026-12-21 ~7:55 AM ET: "great, yes it would be great to push everything that we have from this morning around 9am"

### note · agent:hint-reset · 2026-12-21T12:59:48.250Z
Built and committed, waiting for your word that tw-y5ec landed before merging dev and reporting done. sha 54f5ce33 (pre-merge), bridle-check exit 0, 1642 + 138 tests passed. No migration needed. Browser-checked on a throwaway instance (3270/6270, stopped) at 390 and 1280: intro line, center letter label, refusal message, hint button/list, admin card and add form all say center. Screenshots: /Volumes/Data/work/track-web-workspace/screenshots/tw-3e4p/

### note · agent:hint-reset · 2026-12-21T13:02:23.943Z
done: dev reset clears opened hints and American spelling, check exit 0 (1642 + 138 tests); 54f5ce33. NOT to land before tw-y5ec: dev not yet merged (nothing new on dev at send time), and I have not marked it built. Tell me when y5ec lands and I will merge, recheck and mark built.
