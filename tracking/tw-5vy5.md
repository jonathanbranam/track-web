+++
id = "tw-5vy5"
title = "Xmas scan page: slow the glitch down (Recipient flicker especially)"
kind = "fix"
state = "claimed"
created_at = "2026-12-06T01:23:57.065Z"
updated_at = "2026-12-06T01:34:29.779047Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:slow-glitch",
]
ticket = "5vy5"
+++

docs/tickets/open/slower-glitch-5vy5.md

## Thread

### note · external:aide · 2026-12-06T01:23:57.353Z
readied by external:aide

### note · external:aide · 2026-12-06T01:23:57.417Z
Readied by aide: pacing fix the human asked for.

### note · external:aide · 2026-12-06T01:24:34.687Z
Scope added by aide from the human: "let's add some different errors as well, since the field is there to use". The Last error panel cycles through varied error lines. See the ask.

### note · external:aide · 2026-12-06T01:24:50.126Z
Refined by the human: "receipient changes should be one error type, other glitches should return a different error number". Last error now follows whichever glitch fired; see the ask.

### note · external:aide · 2026-12-06T01:26:17.937Z
Added from the human: "yeah, let's have it move around." (the Tag registry % recovered flickers a few points around the stage's number). See the ask.

### note · external:aide · 2026-12-06T01:26:39.082Z
Added from the human: "another idea is to use something like a system recovering box with squares that fill and then go up and back down". Tag registry gets a block bar that fills and falls back; the % moves with it. See the ask.

### note · external:aide · 2026-12-06T01:27:03.194Z
Reference from the human for the recovery bar: "similar to when running a harddrive scan or fix; the PS4 does it commonly when it is not shut off properly". Added to the ask.

### note · external:aide · 2026-12-06T01:27:42.788Z
Simplified by the human: "It could be just \"Tag registry            XXXXXX____\" similar to that". Label + block bar only, no % or status line. See the ask.

### note · external:aide · 2026-12-06T01:27:53.860Z
Corrected by the human: "Tag registry            XXXXXX____. 61%". Bar plus a moving percentage. See the ask.
