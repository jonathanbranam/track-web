---
id: tw-k7wf
title: "Xmas Write tags page: quietly retry the refresh on return instead of showing 'Load failed'"
kind: fix
created: 2026-12-06
created_by: external:aide
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: []
resolved: 2026-12-06T04:26:02Z
---

## The ask

The human, 2026-12-05 via aide (verbatim):

> when using the Write page, it is going well; written about 38. sometimes after I copy then switch to NFC tools, write, then switch back, it says "Load failed" in yellow letters where it said "Copied" before. It doesn't seem to break anything. what is this message about?

Cause: `client-xmas/src/admin/WriteTagsPage.tsx` reloads the next unwritten tag on `visibilitychange`. On iPhone Safari the network isn't back the instant the page returns, so the fetch fails with Safari's generic "Load failed", which is shown in the status line. The tag on screen is unchanged, so nothing is lost.

Fix: on a failed refresh from returning to the page, retry quietly (e.g. a couple of tries over ~2 s) and don't replace the message; show an error only if the retries also fail, in plain words ("Couldn't reach the server. Tap Written again or reload."). The load after tapping Written keeps showing its errors as now.
