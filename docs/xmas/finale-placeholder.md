# Finale: the placeholder story, loaded and played

Draft 1 of the whole finale, to play through and change. It is for the preview
or a throwaway instance, never production.

## Load it, or load it again

    EMAIL=preview@example.com PASSWORD=preview npx tsx scripts/xmas-finale/load.ts

`--api` gives another server (default `http://localhost:3100`, the preview).

- The text is in `scripts/xmas-finale/draft.json`. Edit it and run again: the
  same five games are updated, found by title. Changing a message's title adds a
  new game and leaves the old one.
- It adds six clue tags for the memory modules the first time and keeps them.
  It prints their addresses.
- It adds plain stand-in pictures (score display, test pattern) only where there
  is none. It never overwrites a picture.
- It refuses while one of its puzzle or scan games is running: press "Start
  everything over" first.
- It touches no other game, no player and neither switch. New games go to the
  end of the list.
- The `rudy` and `fade` lines in the draft are Rudy's replies on the TV's story
  screens and his lines as the memory modules come out. What has been shown is
  in the log on the players' finale page.

## Play it

1. Log the admin in on a phone, and open the Remote (Finale > Remote).
2. TV: open `<site>/terminal` on it. It shows a code; type it in under Finale >
   TV screens.
3. Log the players in on their phones.
4. Remote: turn the finale on (it asks), then "Next".
5. Messages: move on with "End and go to the next".
6. "Repair the GIFTNET" and "Memory modules" wait for everyone to press "I'm
   ready"; "Start now" on the Remote skips that.
7. When all the repairs are done, "Next" brings Rudy's message.

| Puzzle | System | What to do on a phone |
|---|---|---|
| Star | POWER | `906` |
| Bell | LAMPS | `BEAM` |
| Candle | SOUND | `ALIVE` |
| Tree | WIRING | `5264` |
| Stocking | SELF-TEST | Service panel: left flipper, left flipper, coin, right flipper, start, then Run test |
| Snowflake | DISPLAY | `SEEN` (run the test again to see the pattern) |
| Holly | MECHANICAL | `257` |

Then the memory modules, in this order: TEMPER, LOGIC, VOICE, MEMORY, EYE, NOSE.
Without printed parts, open the address the script printed for each on a
logged-in player's phone, in that order (or use the Remote's "Mark the next item
done"). A wrong one starts the order over. The last one restores the system and
shows the closing message.

## Play it again

Both steps:

1. Remote: "Start everything over".
2. Settings > Story: turn off "Restore the system" (starting over leaves it on).

The finale stays on; turn it off on the Remote if you are done.
