---
id: tw-pcv8
title: "Xmas: restore the system by a switch with a confirmation, not by date"
kind: feature
created: 2026-12-18
created_by: external:advisor/xmas
theme: xmas
repos: [track-web]
changes: []
specs: []
blocked_by: []
related: [tw-34ny]
resolved: 2026-12-18T21:50:57Z
---

## The ask

The system is restored (stage 4) only when the human turns it on, never by date. **Must be live before 2026-12-25 6 AM Eastern:** today it would restore itself then, solved or not.

The human, 2026-12-18 (verbatim):

> Yeah, we don't need the timed unlock for the restored system. That can be completely removed, frankly. Let's go ahead and make a separate ticket to remove that and replace it. I think this already exists, but I should have a toggle to turn it on myself. There's no reason to have it on a timer because we don't want it revealed by accident in any case ahead of time. Let's put a confirm button on it too for me, so that I don't accidentally click it and reveal everything.

(The toggle doesn't exist yet: stage 4 comes only from its date. What exists is the Present opening switch, which already asks to confirm and stays as it is.)

## What to build

- Remove the "Stage 4 (restored) starts" date from the System screen, the settings and the API. Stages 2 and 3 keep their dates; stage 3 lasts until the system is restored.
- Add a "Restore the system" switch on the System screen, off by default, showing its state. Turning it on asks to confirm and says what players will see. Turning it off again asks too.
- Give it its own admin route, so saving the settings form never changes it, as with the phase and theme.
- An existing saved restored date is dropped and must not restore anything. After the change the system is not restored, whatever the date.
- The stage preview still shows stage 4 without restoring.
- The finale may turn this on itself later (tw-34ny); nothing to build for that now.

## Done when

- Tests: 2026-12-25 and later stay at stage 3 with the switch off; on gives stage 4 on any date; a settings save with an old `restored` date neither fails nor restores; only the admin can switch it.
- `openapi.yaml`, `llm-context.md` and the xmas-gifts spec are updated. On dev and the preview; production needs the human's go.
