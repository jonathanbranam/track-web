# Finale: the placeholder story, loaded and played

Draft 1 of the whole finale, to play through and change. Agents load it on the
preview or a throwaway instance only. The human alone loads production, with
`--production` ([Production](#production)).

## Load it, or load it again

    EMAIL=preview@example.com PASSWORD=preview npx tsx scripts/xmas-finale/load.ts

`--api` gives another server (default `http://localhost:3100`, the preview).
`--tags` and the picture options ([Production](#production)) work here too.
`--dry-run` writes nothing and says what would be done.

- The text is in `scripts/xmas-finale/draft.json`. Edit it and run again: the
  same five games are updated, found by title. Changing a message's title adds a
  new game and leaves the old one.
- It adds eight clue tags for the memory modules the first time and keeps them:
  six to scan and two wrong ones (MANNERS and HUMOR). It prints their addresses,
  each with its module. Over a finale loaded with six it keeps those six (NOSE's
  is now SCORE's) and adds two.
- It adds each puzzle's picture and repair animation, and the test pattern, only
  where there is none, on any server. Without `--replace`
  ([below](#replace-what-is-there)) it never replaces one. They are the files
  committed beside the script, named by the puzzle's system
  (`scripts/xmas-finale/`):

  | System (symbol) | Picture | Repair animation |
  |---|---|---|
  | POWER (star) | `tv-power.svg` | `tv-power-fixed.svg` |
  | LAMPS (bell) | `tv-lamps.svg` | `tv-lamps-fixed.svg` |
  | SOUND (candle) | `tv-sound.svg` | `tv-sound-fixed.svg` |
  | WIRING (tree) | `tv-wiring.svg` | `tv-wiring-fixed.svg` |
  | SELF-TEST (stocking) | `tv-selftest.svg` | none, on purpose |
  | DISPLAY (snowflake) | `tv-display.svg` | `tv-display-fixed.svg` |
  | MECHANICAL (holly) | `tv-mechanical.svg` | `tv-mechanical-fixed.svg` |
  | test mode | `tv-pattern.svg` | |

  A missing file is reported ("... missing: stocking (no tv-selftest-fixed.svg
  beside the script)") and the rest is loaded. All are used at width 100.
  `--power-picture`, `--lamps-picture` and `--test-picture` (each with its
  `-width`), `--power-repair` and `--lamps-repair` give other files.
- It refuses while one of its puzzle or scan games is running: press "Start
  everything over" first.
- It touches no other game, no player and neither switch. New games go to the
  end of the list.
- The `rudy` and `fade` lines in the draft are Rudy's replies on the TV's story
  screens and his lines as the memory modules come out. What has been shown is
  in the log on the players' finale page.

## Replace what is there

Every run already updates the games' texts and settings. `--replace` adds:

- a picture or repair animation that differs from its file (the bytes, or the
  width) is replaced; a changed width set by hand goes back to the file's;
- a game or picture that is already the same is left alone ("same"), and an
  update says what it replaces;
- it refuses, before writing anything, if any finale game has been started,
  skipped or finished, and names them. "Start everything over" clears that.

It works with `--dry-run`, and with `--production`, `--write` and `--tags`. The
switches, the memory tags and `marksPuzzle` stay as they are.

## Presents at the end

When the last game is solved, each player's phone can show their own present.
It takes three things:

1. A story puzzle that only you mark (Admin > Hunt > Puzzles).
2. For each present, a clue of kind gift (Admin > Hunt > Clues): that story
   puzzle under "Only after the player has solved", **"Wait until every player
   has solved it" ticked**, no clue text for everyone, and the message as the
   owner's own text. Without the tick, a player who never registered their
   present still sees it at the end, but not among their clues afterwards.
3. The puzzle's id as `marksPuzzle` in the settings of "Memory modules" (admin
   API only; `openapi.yaml`). Settings are replaced whole, so send all of them.
   Loading the draft again keeps it.

The mark is made when the TV's closing screen is up, about 40 seconds after the
last module (at once if the finale is turned off first).

An example for the preview or a throwaway instance (never production):

    EMAIL=preview@example.com PASSWORD=preview \
      npx tsx scripts/xmas-finale/example-presents.ts --players NAME,OTHER

It adds a story puzzle "Finale presents (example)", two presents with a tag each
and their clues, and sets the puzzle on "Memory modules". NAME is to register
theirs (with `PLAYER_EMAIL` and `PLAYER_PASSWORD` the script does it), OTHER is
left unregistered. It refuses to run twice.

For another rehearsal, after "Start everything over", take the mark back: Admin >
Hunt > Puzzles, the puzzle, unmark each player (or with an admin token,
`DELETE /api/xmas/admin/mysteries/ID/solved/family`).

## Production

Run by the human only, from the repo root on your own machine, with the code
already pushed and deployed. Without `--production` the script refuses
`*.branam.us`; with it, it refuses any other server, and writes nothing unless
`--write` is given. The pictures and repair animations are those of
[the table above](#load-it-or-load-it-again), so there is no file to restore or
name.

1. Back up production: Admin app (`admin.branam.us`) > Backups > run a timestamped
   backup.
2. Write the memory tags **first**: on `xmas.branam.us`, Admin > Write tags >
   Clue tags. Take eight tags that say "Not in a puzzle yet", one for each
   module: tap Copy, write the NFC tag, tap Written, and note which address
   is on which module (TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE, and the two
   wrong ones, MANNERS and HUMOR).
   The page hands out any unwritten clue tag, also one that already belongs to a
   tag puzzle: don't use that one (the script refuses it). So do the dry run
   **before the modules are glued or wrapped**. Once the finale is loaded, the
   page never hands out these eight again.
3. Set the login, without putting the password in your shell history:

       read -r "EMAIL?Admin email: "
       read -rs "PASSWORD?Password: "; echo
       export EMAIL PASSWORD

4. Dry run. The eight tags are the last part of each address (`/c/<tag>`), in the
   order TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE, MANNERS, HUMOR, separated by
   commas:

       TAGS=aaaa,bbbb,cccc,dddd,eeee,ffff,gggg,hhhh
       npx tsx scripts/xmas-finale/load.ts --production --api https://xmas.branam.us --tags $TAGS

   It should say it would add five games, eight pictures and six repair
   animations (SELF-TEST's is missing on purpose), list your tags beside
   the right modules, and report both switches off. If it refuses a tag, write
   another one for that module (step 2) and run this again.
5. Write: the same command with `--write` added.
6. Check: run the command of step 4 once more (it should say "would update" and
   "picture kept"). On `xmas.branam.us`, Finale > Remote lists the five games and
   the finale is off. Do not turn it on to check: the family would see it.
   Then `unset EMAIL PASSWORD`.

To change the text later, edit `draft.json` and run steps 3 to 5 again. A picture
already there is replaced only with `--replace`
([above](#replace-what-is-there)), in both steps 4 and 5.

### The presents at the end

After the write above, `presents.ts` sets up
[the presents at the end](#presents-at-the-end) from a file of who gets which
box. Keep that file out of the repo (your temp folder or home):

    { "puzzle": "Finale",
      "presents": [{ "player": "Sam", "gift": 1, "box": "ABCD", "paper": "red" }] }

`player` is the name in the family list, `gift` the gift's admin id (the number
in its `/gifts/<id>` address) and `box` its box ID. The gift's recipient must be
the player's name; where it is something else, add `"recipient": "..."` with the
recipient text the gift has. The clue still goes to `player`.

It runs with `TOKEN` (an admin API token) or the `EMAIL` and `PASSWORD` of step
3, from a checkout or a `git archive` of one with `npm install` done.

    npx tsx scripts/xmas-finale/presents.ts --presents PATH --production --api https://xmas.branam.us
    # read what it would add, then the same with --write

It is a dry run unless `--write` is given, and prints each player's text in full
and both switches before and after. Before the first write it refuses if "Memory
modules" is missing, running, or solved without this puzzle set on it, if a
player or present does not match the file, or if a story puzzle of that name is
solved by something other than you. A box that already has another clue is left
alone, and it says so. Running it again changes only what is not yet as the file
says; it never deletes anything, so after changing a player's box, remove the old
clue in Admin > Hunt > Clues.

### Undo

Delete the five games by the admin API (there is no page for it). With an admin
API token (Admin app > Tokens) in `TOKEN`:

    G=https://xmas.branam.us/api/xmas/admin/finale/games
    curl -s -H "Authorization: Bearer $TOKEN" $G     # ids and titles
    curl -X DELETE -H "Authorization: Bearer $TOKEN" $G/ID     # once for each of the five

Delete only those titled "Rudy is in charge now", "Message from ELF", "Repair the
GIFTNET", "Rudy bargains" and "Memory modules". Their pictures go with them. A
running game can't be deleted: press "Start everything over" on the Remote first.

What stays behind: the eight clue tags (in no puzzle, and marked written, so Write
tags does not hand them out; use the same eight to load again), the addresses on
the NFC tags, and your login sessions. The switches were never touched.

## Play it

1. Log the admin in on a phone, and open the Remote (Finale > Remote).
2. TV: open `<site>/terminal` on it. It shows a code; type it in under Finale >
   TV screens.
3. Log the players in on their phones.
4. Remote: turn the finale on (it asks), then "Next".
5. Messages: move on with "Next" ("Done" on a message that is last).
6. "Repair the GIFTNET" and "Memory modules" wait for everyone to press "I'm
   ready"; "Start now" on the Remote skips that.
7. When all the repairs are done, Rudy's message starts by itself 10 seconds after
   the last repair has played; "Next" brings it at once.

| System | Symbol on paper | What to do on a phone |
|---|---|---|
| POWER | star | `374` |
| LAMPS | bell | `BEAM` |
| SOUND | candle | `STILL ALIVE` |
| WIRING | tree | `5264` |
| SELF-TEST | stocking | Service panel: right flipper, left flipper, start, coin, right flipper, then Run test |
| DISPLAY | snowflake | `STAR` (show SELF-TEST on the TV to see the pattern) |
| MECHANICAL | holly | `592` |

The screens name a puzzle by its system and show its symbol beside it.

All seven are a fault, and open, from the start; MEMORY is a fault too and waits
for the rest. On a phone, tap a system to see only it; "Show on the TV" puts its
page up, and off brings the machine back ("Exit to the machine" leaves the TV
alone). Whoever shows one holds the TV for 30 seconds (a bar on the TV), then
others may take it. The Remote picks under "On the TV" at any time. While a
repair plays, phones are told to wait; marking several from the Remote queues
their repairs, up to about 4 minutes for all seven.

Solving POWER or LAMPS plays its 20-second repair animation on the TV, then the
story screen; the Remote's "Skip the animation" cuts it short. It plays again
after "Start everything over". Reloading the TV does not replay it.

Then the memory modules, in this order: TEMPER, LOGIC, VOICE, MEMORY, EYE, SCORE.
MANNERS and HUMOR are wrong ones.
Without printed parts, open the address the script printed for each on a
logged-in player's phone, in that order (or use the Remote's "Mark the next item
done"). A scan out of
order, or of a wrong one, starts the order over. The last one restores the system and
shows the closing message.

## Play it again

Both steps:

1. Remote: "Start everything over".
2. Settings > Story: turn off "Restore the system" (starting over leaves it on).

The finale stays on; turn it off on the Remote if you are done.
