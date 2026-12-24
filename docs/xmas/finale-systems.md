# Finale: the machine's systems

The TV and `/play` list the pinball machine's systems, each FAULT until repaired,
also one of a game that has not been played. Only a puzzle that `waitsFor` another
is NOT OPEN. The TV shows them four to a row.
There is no separate list: a system is a name in a finale game's settings, and
the list is those names in the games' order. Admin API only
(`/api/xmas/admin/finale/games`, see `openapi.yaml`). Settings are replaced
whole on `PUT`, so send all of them. A running game's settings can't be changed.

A puzzle step, holding several systems open at once (LAMPS waits for POWER):

    {
      "kind": "puzzle",
      "title": "Repairs",
      "restoreSystem": true,
      "settings": {
        "puzzles": [
          { "symbol": "star", "system": "POWER", "answers": ["WORD"],
            "clue": "...", "gives": "what stays on screen", "hints": ["..."] },
          { "symbol": "bell", "system": "LAMPS", "waitsFor": ["star"],
            "answers": ["WORD"] }
        ],
        "closing": "Trunk: 0000\nBig bin: 0000"
      }
    }

Any other kind (here `scan-order`) takes the same `system`, with `gives`:

    { "items": [ ... ], "system": "MEMORY", "gives": "..." }

A `scan-order` game may also list wrong modules in `decoys`
(`{ "tag", "label", "rudy"? }`): scanning one during the step starts the order
over, with `rudy` as what Rudy says on the TV. They are not counted, and the
family is never told of them. The Remote shows their labels.

- `system`: up to 30 characters. Shown from the start, so no spoilers in a name.
- `gives`: shown once repaired.
- `waitsFor`: symbols in the same step. Not open (no clue, answer, scan or hint)
  until they are solved; a phone says so, nothing is used up, and the same tag
  or answer works later. Loops are refused.
- `closing`: any kind. Shown once the system is restored and that game is
  solved, on the restored TV screen and on `/play`. So mark the last game
  `restoreSystem: true` and put `closing` on it.
- A skipped game's systems leave the list.

On the Remote, "They solved it" repairs one system of the puzzle step on the TV;
"Finish (solved)" repairs all of a game's. Neither is offered until the game has
begun.

SYSTEM RESTORE counts systems: each is one unit, and a counting game that names
none is one unit. Solving the `restoreSystem` game makes it 100% (and shows
`closing`) even if an earlier system was never repaired.
