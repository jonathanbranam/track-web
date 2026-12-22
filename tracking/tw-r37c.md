+++
id = "tw-r37c"
title = "Xmas: a banner pointing to Put them in order until it's solved"
kind = "feature"
state = "claimed"
created_at = "2026-12-22T04:36:59.560Z"
updated_at = "2026-12-22T11:10:25.764591Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:aide",
    "agent:order-banner",
]
priority = "high"
priority_at = "2026-12-22T11:02:54.484903Z"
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
