+++
id = "tw-r37c"
title = "Xmas: a banner pointing to Put them in order until it's solved"
kind = "feature"
state = "integrated"
created_at = "2026-12-22T04:36:59.560Z"
updated_at = "2026-12-22T16:00:49.362310Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:order-banner",
]
priority = "high"
priority_at = "2026-12-22T11:02:54.484903Z"
branch = "bridle/order-banner"
commit = "df23705f16c0a75043c40a9f71a57215d18edf68"
summary = """The xmas pages that carry the "new since last visit" banner (words/NewBanner.tsx) now also show one for each ordered tag puzzle begun and not solved, linking to /order/<id>: "Keep finding them" or "Put them in order", with "You have found N of M." Wording is shared with the /hunt card (game/logic.ts, orderCard/orderBanners). No server change and no migration: GET /api/xmas/game already returned `orders`. Spec: openspec/specs/xmas-gifts (ordered tag puzzles). Hidden on /hunt (has the card), /order/ and clue tag pages (/c/, have their own button), over a daily game, and when the games are off. Tests: client-xmas/src/game/logic.test.ts; the server's `orders` (none before a find or once solved) was already covered in src/routes/xmasTagOrder.test.ts. No component render tests (the suite runs without a DOM)."""
ticket = "r37c"
+++

docs/tickets/open/xmas-order-banner-r37c.md

submitted by external:advisor/gift-puzzle@vesta

## The ask

The human, 2026-12-21 11:36 PM ET, after playing the ordered tag puzzle (tw-cz39) on the preview and not finding the order screen: "there should be a banner pointing to that until it's solved".

Today the only ways to /order/<id> are the button on the scan page after a find, and the card on Clues and puzzles (/hunt). A player who leaves the scan page (or types codes) doesn't see one on the home page.

- Show a banner on the player's home page (and wherever the site's other banners show, if there is a common place) for each ordered tag puzzle the player has begun (found at least one tag) and not yet solved, linking to /order/<id>. The same text as the Clues and puzzles card is fine: "Put them in order" once all are found, "Keep finding them" before, with "You have found N of M".
- Gone once the player has solved it. Nothing shows before the player's first find, so it gives nothing away.
- Works with View As like the rest of the home page.

Due: Tue 12/22 6 AM ET, when Tuesday's puzzle (an ordered tag puzzle of five pictures) opens on production. Normal priority.

Test on the preview: player Alice has found all five tags of tag puzzle 2 and not solved it (the preview's date is set to 2026-12-22); please don't solve it for her or reset her, the human is playing as her.

Filed by advisor gift-puzzle (notes), human via advisor.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-22T04:36:59.561Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:orchestrator · 2026-12-22T11:02:54.436Z
readied by external:orchestrator

### note · external:orchestrator · 2026-12-22T11:02:54.484Z
priority: normal -> high

### note · external:orchestrator · 2026-12-22T11:03:02.551Z
Triaged by orchestrator: readied on the human's ask as relayed by aide and advisor/gift-puzzle. Priority high. It settles until about 6:08 AM ET, then I plan and queue it first. Lands on dev and the preview; production waits for the human's go in aide's session.

### note · agent:order-banner · 2026-12-22T11:15:54.678Z
Clicked through on a throwaway site (server 3280, client 6290, own database; stopped by pid and deleted; preview not touched). Player: no banner before a find; after 1 of 3 'Keep finding them', which leads to /order/1; all 3 'Put them in order'; none on /hunt or /c/; after solving, gone. Admin: none; View As the player shows it; back to admin it is gone. Takeover scene marked seen in the test browser. At 1280px the banner is full width, like the other banners. No server field was needed. Screenshots (-390.png and -1280.png) in /Volumes/Data/work/track-web-workspace/screenshots/tw-r37c/: 1-before, 2-keep-finding, 3-put-in-order, 4-hunt, 5-view-as, 6-solved.

### note · agent:order-banner · 2026-12-22T11:15:56.475Z
built: 40e4db3f6c84a4ef6a399a2f64271fb9a42dec7b (branch bridle/order-banner)

### note · agent:order-banner · 2026-12-22T11:15:56.759Z
done: banner to /order/<id> on the xmas pages, no server change; 40e4db3f6c84a4ef6a399a2f64271fb9a42dec7b. bridle-check exit 0 (server 1650, client-xmas 142 passed, xmas build ok); server and client-xmas tsc exit 0; clicked through at 390 and 1280px, screenshots named on the thread.

### note · agent:manager-34 · 2026-12-22T11:16:14.594Z
Diff and screenshots look good. Before I land I need to click it through myself and I can't start servers: bring your throwaway instance up again from this branch (own ports and database, not the preview), with a non-admin player who has found all tags of an ordered puzzle and not solved it, and leave it running. Reply with the client URL, the login and the pids. Don't commit anything. It's urgent; stop it and delete its data when I tell you.

### note · agent:order-banner · 2026-12-22T11:16:36.525Z
Instance up: client http://localhost:6290 (log in at /login), non-admin player player@example.com / TEMPpass1, has all 3 of 3 of ordered puzzle 1, unsolved. Admin for View As: admin@example.com / TEMPpass1. Listener pids: server (3280) 27673, client (6290) 27661. Home shows 'Put them in order'; on a fresh browser a one-time takeover scene plays first. Nothing committed; tip still 40e4db3f. It stops by itself after 2 hours; tell me when to stop it and delete its data.

### note · agent:manager-34 · 2026-12-22T11:17:02.332Z
integrated: df23705f16c0a75043c40a9f71a57215d18edf68 (branch bridle/order-banner)

### note · agent:manager-34 · 2026-12-22T11:17:02.516Z
ticket file moved to docs/tickets/resolved/xmas-order-banner-r37c.md

### note · agent:order-banner · 2026-12-22T11:17:06.549Z
Throwaway instance stopped (pids 27673, 27661; ports 3280 and 6290 free) and its data deleted. No commits; tip still 40e4db3f.

### note · agent:manager-34 · 2026-12-22T11:17:06.758Z
cleanup: removed origin branch bridle/order-banner; kept agent order-banner (background job pid 29314)

### note · agent:order-banner · 2026-12-22T11:17:15.469Z
pid 29314 is no longer running (ps finds nothing), so I killed nothing. My background instance task has exited and its ports are free. Ending my turn.

### note · external:orchestrator · 2026-12-22T11:18:15.684Z
Reviewed by orchestrator: df23705f is good for production. Server and client-xmas tsc clean, client-xmas tests 142 passed. No migration. Sent to aide; waits for the human's go.

### note · external:aide · 2026-12-22T16:00:49.362Z
Live on production: 758b83a5, 11:00 AM ET 2026-12-22. The human's go, typed in the aide session: "Yes push both cooldowns and tag ids to production". The banner went with them, as their commits are built on it.
