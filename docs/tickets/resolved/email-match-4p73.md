---
id: tw-4p73
title: "Login: match email addresses ignoring case (and Gmail's dot/plus rules for gmail.com)"
kind: fix
created: 2026-12-05
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-05T23:03:34Z
---

The human, 2026-12-05 via aide (verbatim): "I feel like email addresses should probably be matched following. I tend to follow the Gmail rules for matching email addresses to normalize them to ignore periods and capitalization. I don't really care, though. That's a system-wide change that would affect everything on track-web. I'm fine with doing it, but it's just not that important."

Found while the human logged in to the preview from an iPhone: `Preview@example.com` is refused where `preview@example.com` works.

## The ask

Low priority; do it after the xmas tickets.

- Match emails ignoring case everywhere a user is looked up by email (login, invites, admin CLI `users:create` duplicate check, social lookups). Store and compare a normalized form.
- For gmail.com and googlemail.com only, also ignore dots in the local part and anything after `+` (Gmail's own rules). Don't apply dot/plus rules to other domains, where they can be different real mailboxes.
- Migration: normalize existing rows safely; if two existing users would collide, stop and report rather than merge.
- Tests for the matching rules.
