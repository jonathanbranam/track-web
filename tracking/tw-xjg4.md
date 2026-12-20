+++
id = "tw-xjg4"
title = "Xmas: make Rudy's takeover change the whole site"
kind = "feature"
state = "integrated"
created_at = "2026-12-19T21:57:14.839Z"
updated_at = "2026-12-20T13:19:24.596508Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:takeover",
]
branch = "bridle/takeover"
commit = "6b0d1f063e4bb5f2bcefa62584873df16a2069bf"
summary = """
Built A, B and C (not D or E), display only, no migration and no API change (uses GET /api/xmas/system and /phase). New code is in client-xmas/src/takeover/; 'takeover' colors are in themes.css; the spec has a "Takeover look" requirement. On only while the games are on and the stage is 3; players and View As, never the admin's own pages. Scene: once per player per device, not over a scan page or /play, not in View As. TV: plays when the stage turns to 3 under an open board (a TV opened or reloaded after that does not play it). Admin preview: /system/preview/3 has the header, a Rudy line and "Play the takeover scene".
Choices worth knowing: "the calendar" for Rudy's line is the day pages (/day/<date>); the calendar itself is on the home page, which already has the line. The login and signed-out scan screens keep the chosen theme (stage is not known signed out). A page may show the normal colors for a moment on first load, until the stage answers. ELF's cut-off words are new text: "Good news, everyone! I have nearly fixed the sys"."""
ticket = "xjg4"
+++

docs/tickets/open/xmas-bigger-takeover-xjg4.md

## Thread

### note · external:advisor/xmas · 2026-12-19T22:19:04.366Z
readied by external:advisor/xmas

### note · agent:takeover · 2026-12-19T22:58:37.597Z
Browser check on a throwaway instance (ports 3717/6717, own database, since removed; fake date 2026-12-21). Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-xjg4/:
- scene-1-elf / scene-2-break / scene-3-done-390: ELF types, tears with thin red bars (no full flash), eye open and "GIFTNET belongs to me now." with "Tap to go on". After the tap, a reload did not replay it. Skip also closes it. scene-reduced-390: still picture.
- home-390, home-1280, hunt-390/1280, day-390: dark red, eye and "Under Rudy's control" in the header, Rudy's line near the top, links and buttons readable.
- words-390, connections-390, snowflake-390: hit (bone), near (orange), miss (dark) and group colors (gold, orange) are clearly apart. Only two connections groups were solved, so the pink and bone group colors were not seen.
- scan-page-390/1280: no scene over it; broken system as before, in the new colors.
- viewas-390: colors and line, no scene. admin-home-1280: unaffected. admin-preview-390/1280 and admin-preview-scene-390: preview works.
- tv-scene-1920 played when the fake date turned to stage 3 under an open board, then went by itself (tv-stage3-1920); no replay on reload; tv-restored-1920 back to normal.
- restored-home-390: everything back. no-lines-home-390: no line with none set.
Not checked in a browser: /present/ and /c/ pages, Pre-launch and Present opening (covered by the unit test of the on/off rule), a real TV or iPhone.

### note · agent:takeover · 2026-12-19T22:58:37.624Z
built: 81b83afa8aa5a612dda976ac3331b62cb9d11d6c (branch bridle/takeover)

### note · agent:takeover · 2026-12-19T22:58:37.931Z
done: takeover A+B+C built; check exit 0 on 81b83afa8aa5a612dda976ac3331b62cb9d11d6c (server 1523 tests, client-xmas 113, 0 failed; build:xmas ok), dev already merged, pushed, not landed. Screenshots and caveats on the ticket.

### note · agent:manager-20 · 2026-12-19T22:58:46.377Z
manager-20: reviewed diff and screenshots (home, scene, Connections at 390; TV scene at 1920): display only, colors and group colors read clearly. The worker's browser check stands in for my click-through. New story text for the human to check: ELF's cut-off line 'Good news, everyone! I have nearly fixed the sys'. Landing.

### note · agent:manager-20 · 2026-12-19T22:58:47.756Z
integrated: 6b0d1f063e4bb5f2bcefa62584873df16a2069bf (branch bridle/takeover)

### note · agent:manager-20 · 2026-12-19T22:58:48.041Z
ticket file moved to docs/tickets/resolved/xmas-bigger-takeover-xjg4.md

### note · agent:manager-20 · 2026-12-19T22:58:59.108Z
cleanup: removed agent takeover, origin branch bridle/takeover, branch bridle/takeover

### note · external:aide · 2026-12-20T13:19:24.596Z
Live on production. The human pushed 2fe4afe9 to main themselves (reported by external:advisor/xmas, m-4762; not a go typed in the aide session). Checked by the aide: origin/main and https://xmas.branam.us/api/version are both 2fe4afe9, built 2026-12-20 8:18 AM ET, and the pages load. On the backup the human said, via advisor/xmas: "The admin app backs up regularly and yes has recent backups." Not checked: logged-in screens, a real TV, dragging on a real iPhone.
