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

Or, instead of `system`, `"solves": "stocking"`: the symbol of a puzzle of the
same step that has no `answers` or `tag` (give the system, clue, `gives` and
`waitsFor` on the puzzle). The panel is then there from when that puzzle is open,
and stays; before that the server refuses any sequence alike. The first run
solves the puzzle, by whoever ran it, and the test stays on the TV even when that
solves the step. Once that puzzle is solved (also by "They solved it") and both
its picture and the result's are set, there is no panel any more: the puzzle's
page on the TV is the result's picture, at the same size and place.

`mocks` (up to 20 lines) are Rudy's: one is picked for each wrong sequence, never
the last one again, shown under NO RESPONSE (which then stays 4 seconds longer)
and kept in the log.

The result picture, under the size rule in [[docs/xmas/finale-pictures]]:

    curl -X PUT -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: image/svg+xml" --data-binary @card.svg \
      "$API/api/xmas/admin/finale/games/$ID/test-mode/picture?width=100"

- The panel appears once that game has begun, and, without `solves`, stays after it is solved. With
  more than one test mode, the first begun game's counts.
- With a picture the TV shows the picture alone (`text` is not shown).
- "Back to the systems" (any phone) or "Stop the test" (Remote) ends it, leaving
  no picture up. Picking a view under "On the TV" also ends it, once the result
  is up; while the self-test plays, a pick is refused. "Run it again" (any phone) starts it over while it is up.
- Solving anything but the test's own puzzle also ends a result, so that the
  repair and story screen can play; SELF-TEST's own story screen, if it has not
  played yet, is then dropped.
- Solving a game, starting one, the status board, the finale switch and starting
  everything over also end it. Solving one puzzle of a step ends a result, not a
  test being played.
- `system` is on the systems list as FAULT until the first run.
- The sequence is checked by the server and never sent; a wrong one starts no wait.
