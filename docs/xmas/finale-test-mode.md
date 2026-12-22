# Finale: test mode

The pinball machine's service panel on `/play`: LEFT FLIPPER, RIGHT FLIPPER,
START, COIN, then RUN TEST. The right sequence runs SELF-TEST on the TV (6
seconds), then the result for a set time. Any number of times, by anyone.

It is part of a puzzle step's settings (admin API, `openapi.yaml`). Settings are
replaced whole on `PUT`, so send them with the puzzles:

    "testMode": {
      "sequence": ["left", "left", "right", "coin"],
      "seconds": 300,
      "text": "shown only if there is no picture",
      "system": "DIAGNOSTICS"
    }

The result picture, under the size rule in [[docs/xmas/finale-pictures]]:

    curl -X PUT -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: image/svg+xml" --data-binary @card.svg \
      "$API/api/xmas/admin/finale/games/$ID/test-mode/picture?width=100"

- The panel appears once that game has begun, and stays after it is solved. With
  more than one test mode, the first begun game's counts.
- With a picture the TV shows the picture alone (`text` is not shown).
- "Back to the systems" (any phone) or "Stop the test" (Remote) ends it, leaving
  no picture up. "Run it again" (any phone) starts it over while it is up.
- Solving a game, starting one, the status board, the finale switch and starting
  everything over also end it. Solving one puzzle of a step does not.
- `system` is on the systems list as FAULT until the first run.
- The sequence is checked by the server and never sent; a wrong one starts no wait.
