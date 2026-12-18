---
id: tw-95wa
title: "Xmas: clue tags at /c/, and tag puzzles with a launch time and a message for each tag"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-18T23:06:41Z
---

## The ask

Clue tags: a second kind of tag, with its own short URL, for things that are not presents. A tag puzzle groups them, with a launch time and a message for each tag. The human asked for this on 2026-12-18 and it is **wanted on production that same evening**: they write the tags and hang five stars for a puzzle that opens 2026-12-19 at 6 AM ET. Keep it small.

### The human's words, 2026-12-18 (verbatim)

> I feel like we should just not use the same URL. I'm fine with rewriting these tags, so I feel like we should just reserve the G for gifts only, and then let's use a new short URL, maybe a C for clue tags or something like that. I just feel a lot better about that.

> If you scan a clue tag, we'll know exactly what's going on, and we can show the right thing. In the site I will go through, I'll need a similar thing of associating the ID. I need the site to help me generate IDs for clue tags, and they need to be distinct. They should just all be distinct, frankly, from gifts and clues, just to make it easier for me.

> I'll have it so that, for a given puzzle or clue, I'll get an ID and register it, and then set the messages. Like you said, every clue, every puzzle needs to have a launch time, including those clues associated with it. If anyone scans it early, it says something along the lines of, "Yeah, it's too early. This isn't unlocked. You haven't unlocked this yet. Try again later."

> Once it's unlocked, I definitely want custom messages for the clues, not saying, "I don't want to say 'not a gift yet.'" I want to say, "No, you're wrong. Ha ha ha," whatever funny message we come up with.

The first puzzle (from the human, via advisor gift-puzzle): five paper stars on the tree, each with its own tag. The swirl is right: a success message from ELF, which stays in that player's clue list. The other four: a line from Rudy, nothing solved, any number of tries. Each player solves it alone; nobody is told when another does.

The rest is the advisor's design.

## Clue tags

- URL `https://xmas.branam.us/c/<id>`. `/g/` is for presents only.
- IDs are made by the site, like gift tag IDs: same length and letters, and at least 2 positions different from every gift tag ID, box ID and other clue tag ID. One ID is never both. `/g/<clue tag id>` and `/c/<gift tag id>` answer as an unknown ID.
- The Write tags page can write clue tags too: next unwritten ID, Copy, Written. Clue tags are listed apart from gift tags, and never offered for a present.
- Place clues already on a `/g/` tag keep working. New ones use clue tags; the old way of putting a blank gift tag on a place clue goes from the admin screens.

## Tag puzzles

An admin screen and API (admin session or API token) to create, change and delete them. A tag puzzle has:

- the admin's name for it, and its **launch time** (Eastern, required);
- a too-early message (optional; the default is "You haven't unlocked this yet. Try again later.");
- its tags: for each, the clue tag's ID, the admin's private label ("swirl"), **right or wrong**, and its message.

Adding a tag to a puzzle offers "Get a new ID" (shows the URL to write, with Copy) or takes one typed or pasted. The admin opening a blank clue tag's URL can pick a puzzle for it; opening one in use goes to its puzzle.

## What a player sees at `/c/<id>`

- **Before the launch time:** the too-early message. Nothing is recorded, so they have to come back. The same message for a clue tag not in a puzzle, and when the games are off, so a thing hung early gives nothing away.
- **Right:** its message at once on that page, spoken by ELF. The clue is theirs from then on: in the clue list, with the same text, as a place clue is today.
- **Wrong:** its message at once, spoken by Rudy. It is never a find: not in the clue list, banner, calendar, counts, TV board or sharing, however often it is scanned.
- Signed out: asked to log in, then back to the same page. The words there must not call it a gift.
- The page works whether or not the hunt has started. Player wording never says "tag" or "scan".

The admin sees, per tag, who opened it and when (right, wrong and too early). View As shows what that player would get and records nothing.

Sharing from the share date applies to a right one as to other clues. The TV board counts a right one, but doesn't name who found it, for these clues only.

## Later, not here

The finale's scan games use clue tags as well as gift tags as their items (tw-uxsn, tw-pfvj, tw-ub5a).

## Done when

- Tests: IDs distinct across all three kinds; before, at and after the launch time; right and wrong; a wrong one in no list, count or board, also after the share date; a right one only for the player who opened it; nothing in a player's response says which other tags exist or which is right; an API token can do the whole setup; old `/g/` place clues still work.
- Checked in a browser at phone size: too early, right, wrong, the puzzle screen and writing a clue tag. Screenshots saved and named on this thread for the human.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec updated.
- On dev and the preview; production needs the human's go. Say which commit to pin.
