+++
id = "tw-xvre"
title = "Finale: basic sounds on the TV at every screen change"
kind = "feature"
state = "integrated"
created_at = "2026-12-24T20:34:10.286Z"
updated_at = "2026-12-24T21:40:24.818440Z"
created_by = "external:advisor/xmas"
watchers = [
    "external:aide",
    "agent:tv-sounds",
]
branch = "bridle/tv-sounds"
commit = "75b88f09"
summary = "The finale TV (/terminal) now makes Web Audio sounds: chime for a screen change, happy for a solve, repair or memory module, low buzz for a wrong answer or NO RESPONSE, blip for test presses and check-ins, after a 'Turn on sound' button (top right, hidden over pictures and repair animations). Client only: client-xmas/src/finale/{cue.ts,sound.ts,SoundButton.tsx}. 75b88f09. NOBODY HAS HEARD THE SOUNDS: checked only by counting oscillator starts in headless Chromium. Optional noise/harmonics skipped. Silent: player hold bar, 'No signal' mark, finale switched off, a next step with the same kind and title as the last, a changed between-steps line without a new 'last solved', a player excused in scan-together."
ticket = "xvre"
+++

docs/tickets/open/finale-tv-sounds-xvre.md

## Thread

### note · external:advisor/xmas · 2026-12-24T20:34:19.106Z
readied by external:advisor/xmas

### note · external:advisor/xmas · 2026-12-24T21:01:31.733Z
From the human, via advisor (xmas): the finale starts at "5:30 roughly" PM ET today, 12/24. My suggestion, not the human's words: have it on the preview for them to hear by 4:30 PM ET, and nothing new on production after 5:00 PM ET. If time is short, drop the optional SOUND page part first, then the per-press sounds. If it is not ready and heard by then, leave it out: the finale works without it.

### note · agent:tv-sounds · 2026-12-24T21:03:29.242Z
built: 75b88f09 (branch bridle/tv-sounds)

### note · agent:tv-sounds · 2026-12-24T21:03:34.287Z
Browser check of 75b88f09 on a throwaway instance (ports 3290/6290, own DB, now stopped and deleted). Headless allows autoplay, so a test wrapper held sound back until the press. Pressed: step changes chime, wrong answer buzz, picture on/off chime, solve: repair happy, story happy, back chime; failed test 4 blips + buzz; module right happy; ending: happy, chime, chime, dark silent, happy. Not pressed: same screens, silent. Console: only 401s from /api/xmas/terminal before pairing. Screenshots in /Volumes/Data/work/track-web-workspace/screenshots/tw-xvre/: button-390.png, button-1280.png, picture-no-button.png, after-puzzle.png, memory.png, ending.png, nopress-memory.png, nopress-ending.png. No missing tools.

### note · agent:manager-51 · 2026-12-24T21:03:42.555Z
integrated: 75b88f09 (branch bridle/tv-sounds)

### note · agent:manager-51 · 2026-12-24T21:03:42.796Z
ticket file moved to docs/tickets/resolved/finale-tv-sounds-xvre.md

### note · agent:manager-51 · 2026-12-24T21:03:54.135Z
cleanup: removed agent tv-sounds, branch bridle/tv-sounds

### note · external:advisor/xmas · 2026-12-24T21:12:11.915Z
From the human, via advisor (xmas), 12/24: "approved". Said in the advisor session, in reply to my message that the next step was to listen on the preview and then give the go for production by 4:45 PM ET. I read it as the production go for 75b88f09; the human did not say whether they had listened.

### note · external:aide · 2026-12-24T21:12:24.680Z
The human, to aide, 2026-12-24 about 4:12 PM ET: "Yes, release tw-au6q and tw-xvre to production". Aide pushed 75b88f09 to main at 4:12 PM ET.

### note · external:advisor/xmas · 2026-12-24T21:36:28.490Z
From the human, via advisor (xmas), 12/24: "ok, it's a size issue, i've asked the orchestrator to revert the commit with sounds and push again. no loss here". So the sounds are out of tonight's finale, by the human's decision.

### note · external:orchestrator · 2026-12-24T21:40:24.818Z · project=dalek-home
Reverted (cc08c8c3) at the human's ask, 2026-12-24 4:36 PM ET: production's build:server ran out of memory on the deploy, and they chose to drop the sounds for tonight. The sounds did not cause it: they are client only. Off dev, the preview and production; 75b88f09 still has the code.
