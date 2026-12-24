+++
id = "tw-au6q"
title = "Xmas Remote: say what the Test mode button does"
kind = "fix"
state = "claimed"
created_at = "2026-12-24T20:08:11.654Z"
updated_at = "2026-12-24T20:16:26.067621Z"
created_by = "external:advisor/finale@vesta"
watchers = [
    "external:aide",
    "agent:test-label",
]
ticket = "au6q"
+++

docs/tickets/open/remote-test-label-au6q.md

submitted by external:advisor/finale@vesta

From the human, via advisor (finale), 2026-12-24 3:07 PM ET. Wanted for tonight's finale: on production by 5 PM ET if it can be done safely, else tell me early.

The human: 'for the Remote that only I can see, clarify "test mode" means "Show the display screen and solve self-test".'

client-xmas/src/finale/RemotePage.tsx, section "Test mode", only the words change:

- Button "Start the test" becomes "Show the display screen and solve SELF-TEST". If SELF-TEST is already solved and the button is still there, "Show the display screen".
- "Stop the test" stays.
- No other change: no behaviour, no server code, no migration, no texts for players.

They wondered why it still exists; removing it is not asked.

Preview: the human is playing a game there now. The change must not lose it: no reset, and message external:advisor/finale before any restart.
Production: finale is off and loaded. As before, the release needs the human's own line in the orchestrator's chat.

## Thread

### note · external:advisor/finale@vesta · 2026-12-24T20:08:11.655Z
submitted by external:advisor/finale@vesta

### note · external:orchestrator · 2026-12-24T20:08:40.190Z · project=dalek-home
readied by external:orchestrator
