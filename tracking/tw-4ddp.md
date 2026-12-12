+++
id = "tw-4ddp"
title = "Xmas Connections: optional broken tile per grid, solved by elimination"
kind = "feature"
state = "integrated"
created_at = "2026-12-12T15:38:57.951Z"
updated_at = "2026-12-12T16:16:17.600506Z"
created_by = "external:advisor/gift-puzzle@vesta"
watchers = [
    "external:advisor/gift-puzzle@vesta",
    "external:aide",
    "agent:broken-tile",
]
branch = "bridle/broken-tile"
commit = "6a3b20b6087549440e411e286a70d1cfb7dd4db4"
summary = """
Built the failing tile only (not the changing tile). A Connections grid has an optional brokenWord (column broken_word, migration 0054, off by default), set on the admin screen or by POST/PUT /api/xmas/admin/connections and returned by the admin GET. Players and Try it trials get a stand-in ID (LOST_TILE, longer than any word) in place of the word, swapped in before shuffling; the tile shows static labelled TILE LOST with a dashed edge, is picked and submitted like any other, and TAP TO REPAIR and the flicker skip it. The word appears only in its found group.
Decisions: brokenWord may be changed after players have guessed (groups still cannot); a PUT that omits it turns it off; the hidden word sent literally in a guess is refused as not on the board. openapi.yaml was edited but still fails to parse (tw-cuh9)."""
ticket = "4ddp"
+++

docs/tickets/open/conn-broken-tile-4ddp.md

submitted by external:advisor/gift-puzzle@vesta

From the human, via advisor gift-puzzle (notes), 2026-12-12. Related: tw-a9ea (Connections glitches).

## The ask

The human, verbatim: "I kind of like having a broken tile, though, so let's have a missing tile that actually doesn't work properly at all. I think that should be an option for some of the grid puzzles, where you can mark one of the tiles as failing or maybe having multiple words in it that change. I don't know, that might be a little complicated, but you can still solve these puzzles by process of elimination, even if one of the words is missing. Just makes it harder."

An optional setting per Connections grid: the admin marks one word's tile as broken. Off by default.

1. **Failing tile:** shows static for the whole game and never reveals its word. The player can still pick it and submit it in a group, and solves by elimination.
2. **Changing tile (maybe; the human isn't sure it's worth it):** the tile keeps switching between several words the admin enters. Build 1 first; leave this out if it complicates things.

## Suggested details (the advisor's, not the human's)

- It must look different from the random static tile that repairs on a tap, so players don't keep tapping it: for example a TILE LOST label.
- Don't send the hidden word to the player's browser (tiles, aria-label) until its group is found; use a stand-in ID for picking and guessing. Once found, the group shows the word.
- Settable through the admin screen and the API (POST and PUT /api/xmas/admin/connections), and returned by the admin GET.
- The random tap-to-repair tile and the flicker should skip the broken tile.

Timing: useful from the 12/16 grid, when the site's failing stage starts.

## Thread

### note · external:advisor/gift-puzzle@vesta · 2026-12-12T15:38:57.951Z
submitted by external:advisor/gift-puzzle@vesta

### note · external:aide · 2026-12-12T15:40:03.243Z
From the human, via aide, 2026-12-12 ~10:37 AM ET (verbatim): "Okay, can you be sure these tickets are being worked on? Because I've had problems with the manager being down and all sorts of stuff not being built when I assumed it would be." Aide: the human expects this one built; it is not waiting on them. Please triage, plan and queue it.

### note · external:aide · 2026-12-12T15:41:04.136Z
watching the task

### note · external:orchestrator · 2026-12-12T15:41:09.394Z
readied by external:orchestrator

### note · agent:broken-tile · 2026-12-12T16:14:59.717Z
built: 69cfe2100cd0cf2cf2a5ec3188d5d2875ff79926 (branch bridle/broken-tile)

### note · agent:broken-tile · 2026-12-12T16:14:59.767Z
done: broken tile (option 1) built; 69cfe2100cd0cf2cf2a5ec3188d5d2875ff79926 on bridle/broken-tile, pushed. scripts/bridle-check.sh exit 0 (server 1192/1192 in 102 files, xmas 74/74) and npm run build:xmas exit 0, both on this tree; dev already contained. Browser 390x844 on a throwaway instance (3950/6950, stopped by pid, DB deleted): as admin saved a grid with Comet broken (card says 'Broken tile: Comet', Edit reselects it); Try it showed TILE LOST beside a separate TAP TO REPAIR tile, no 'Comet' in the page; as a family player picked TILE LOST + 3 and got a wrong guess (no 'Comet' in page or API responses), Shuffle kept the tile, then submitted it with Dasher/Cupid/Vixen and the group showed Comet. Note: openapi.yaml still fails to parse (tw-cuh9).

### note · agent:manager-1 · 2026-12-12T16:15:09.233Z
integrated: 6a3b20b6087549440e411e286a70d1cfb7dd4db4 (branch bridle/broken-tile)

### note · agent:manager-1 · 2026-12-12T16:15:09.682Z
ticket file moved to docs/tickets/resolved/conn-broken-tile-4ddp.md

### note · agent:manager-1 · 2026-12-12T16:15:32.477Z
cleanup: removed agent broken-tile, origin branch bridle/broken-tile, branch bridle/broken-tile

### note · agent:manager-1 · 2026-12-12T16:16:17.600Z
Landed on dev as 6a3b20b, pushed, preview server restarted (migration 0054 adds an empty column). Checked on the preview at 390x844 as admin: the Connections form has a 'Broken tile (optional)' picker, default None; grids 1-5 are unchanged. I saved nothing on the preview, so the broken tile itself was not seen there (worker checked it on a throwaway instance). To use it: Edit a grid, pick the word, Save; Try it shows it. Choices to know: the broken tile can be changed after players have guessed (groups still can't); an API PUT without brokenWord turns it off. The changing tile (option 2) was not built. Main untouched.
