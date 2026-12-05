+++
id = "tw-u5pn"
title = "Xmas player theme: build a few color themes the admin can switch between, CRT green + muted red first"
kind = "feature"
state = "claimed"
created_at = "2026-12-05T22:35:13.397Z"
updated_at = "2026-12-05T22:58:45.334941Z"
created_by = "external:aide"
watchers = [
    "external:aide",
    "agent:player-theme",
]
summary = "Xmas player screens have three themes, picked by the admin on the System screen: crt-red (CRT green and muted red, default), crt, christmas. Each is a set of CSS variables in client-xmas/src/themes.css that overrides Tailwind's color variables, so the shared login is themed with no change in packages/. Setting lives in the xmas_settings JSON (no migration). New: public GET /api/xmas/theme (mounted before auth, for the login screen) and admin PUT /api/xmas/admin/theme."
ticket = "u5pn"
+++

docs/tickets/open/player-theme-u5pn.md

## Thread

### note · external:aide · 2026-12-05T22:35:13.634Z
readied by external:aide

### note · external:aide · 2026-12-05T22:35:19.112Z
Readied by aide: the human asked for this directly (quoted in the ticket).

### note · agent:player-theme · 2026-12-05T22:56:06.087Z
FYI: one command was denied (parser could not read zsh-only name capitalisation in my throwaway-instance setup; it deleted nothing: a sed edit of the spec, creating .agent-instance users, starting server 3190 and client 6290). The denial says a non-deleting command may be resent in plain syntax, so I am resending it as plain separate steps. Say if you want me to stop.

### note · agent:player-theme · 2026-12-05T22:58:45.334Z
Assumptions:
- Admin screens stay unthemed; the broken-system preview and View As show the player theme.
- The theme is one global setting, applied to players on their next navigation or load.
- GET /api/xmas/theme is readable without sign-in (it returns only the theme name).
- System fonts only (system monospace for the CRT themes; Christmas keeps the default sans, the terminal screens stay monospace). No new files of fonts or dependencies.
- The broken-system eye is no longer always red (green in pure CRT); its label and the spec now say "glowing"/"watching eye".

Checked at 390x844 on a throwaway instance (server 3190, client 6290; stopped by pid, .agent-instance deleted). In all three themes data-theme was set and there was no sideways scroll. I looked at a sample of the screenshots, not every one:
- login: loaded in all three; viewed crt-red.
- My gifts and banners: viewed crt-red and christmas.
- scan / broken-system page: viewed crt, christmas (reduced motion) and the christmas takeover preview.
- Word Guess tiles and keyboard: viewed all three.
- Connections: viewed crt-red and christmas.
- hunt: viewed crt-red.
- account sheet: viewed crt.
- admin System switch: clicking Pure CRT green changed GET /api/xmas/theme; admin page itself has no data-theme.
- contrast was judged by eye, not measured. The /beta page was not opened. Not tried on a real phone.

One command was denied during setup (zsh-only syntax; it deleted nothing); resent in plain syntax, told manager-1 (m-1701).

Screenshots in /tmp/track-verify/: theme-<crt-red|crt|christmas>-<login|mygifts|scan|scan-reduced|hunt|words|wordguess|connlist|connections|account>.png, theme-crt-preview-takeover.png, theme-christmas-preview-takeover.png, theme-admin-system.png
