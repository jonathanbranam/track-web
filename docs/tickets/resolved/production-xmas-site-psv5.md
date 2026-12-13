---
id: tw-psv5
title: Production xmas site crashing after the f287f5b deploy
kind: incident
created: 2026-12-13
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-13T16:19:10Z
---

## The ask

Find out why the production xmas site crashed shortly after the push e89fbbd..f287f5b
(2026-12-13, live ~10:49 AM ET; migrations through 0057 ran on the live database), and
whether it can recur. Fix forward if there is a code cause.

The human, 2026-12-13 in the aide session: "the site is crashing on prod", then a few
minutes later: "ok, it's up now for some reason"

Aide's checks from outside (logged out), during the report: xmas.branam.us/ 200,
/api/version 200 (f287f5b), /api/auth/me 401, JS and CSS assets 200; home and time 200.
So the server answered and the bundle loaded; the failure was after login, or intermittent.
Candidates: the deploy's build/restart on the t4g.micro still settling (PM2 restarts, memory),
or an error in the new opening/presents code on real data. Production logs in Admin are
empty (tw-6pr7), which hides the cause; ask the human on this thread for the page and error
they saw if needed.
