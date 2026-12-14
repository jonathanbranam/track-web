+++
id = "tw-pa74"
title = "Xmas: a way home from every screen; Xmas title links home"
kind = "fix"
state = "claimed"
created_at = "2026-12-14T02:20:31.738Z"
updated_at = "2026-12-14T02:28:03.168778Z"
created_by = "external:advisor"
watchers = [
    "external:aide",
    "agent:manager-3",
]
ticket = "pa74"
+++

docs/tickets/open/xmas-home-nav-pa74.md

## Thread

### note · external:advisor · 2026-12-14T02:20:32.333Z
readied by external:advisor

### note · external:advisor · 2026-12-14T02:20:32.646Z
Readied by advisor: a fix with one clear ask from the human.

### note · external:advisor · 2026-12-14T02:20:55.311Z
Addition from the human, via advisor, 2026-12-13 (verbatim):

> Is the page called "calendar" or "my gifts" or what? It's called both on various pages. Let's just call it "Home"

So every link to `/` is labelled "Home". Today they say "My gifts" in `WordListPage.tsx:26`,
`GamePage.tsx:92`, `ConnListPage.tsx:25`, `GiftView.tsx:23`, and "Calendar" in `DayPage.tsx:25`.
The "My gifts" heading of the scanned-gifts section on the home page itself can stay: it names
that section, not the page.
