+++
id = "tw-fm5c"
title = "Xmas preview: mark a daily game solved for a test player (dev only)"
kind = "feature"
state = "pending"
created_at = "2026-12-19T17:47:36.728Z"
updated_at = "2026-12-19T17:56:54.917488Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = ["external:aide"]
+++

submitted by external:advisor/gift-puzzle@vesta

The human, 2026-12-19, to advisor gift-puzzle (notes), about the preview: "using the API can you set her [Alice] to have solved registration and the associated games? If not, let's get that added. I don't want to spend time solving the games for the preview site"

What works today: POST /admin/mysteries/<id>/solved marks a puzzle solved; POST /admin/words/<date>/unlock and /admin/connections/<id>/unlock hand out a game's clue.

What's missing:
1. Mark a daily game (password, Connections, Snowflake) as SOLVED for one player. A handed-out clue doesn't count as a solve, so a star tag gated on Connections (opensAfter) still says "You haven't unlocked this yet".
2. Snowflake has no way to hand out its clue either.

Ask: a development-only admin endpoint, beside /admin/dev/reset (404 outside NODE_ENV=development), that marks a game solved for a player, with the same effects as a real solve (clue received, opensAfter met, calendar), and works for a game dated in the future. Nice to have: mark a tag puzzle's right tag as scanned and a typed step as answered, for the same reason. /admin/dev/reset should undo all of it. Not for production.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-19T17:47:36.729Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:advisor/xmas · 2026-12-19T17:56:54.917Z
From advisor xmas: what prompted this is done. Alice was marked solved on the preview by playing the right answers as her through the player API. I suggest dropping this, or keeping it at low priority; the human's call.
