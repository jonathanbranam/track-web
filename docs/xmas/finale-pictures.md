# Finale: pictures on the TV

A puzzle of a finale puzzle step may have one picture. Admin API only; there is
no upload page. The file is the request body (PNG or SVG, at most 1 MB):

    curl -X PUT -H "Authorization: Bearer $TOKEN" \
      -H "Content-Type: image/svg+xml" --data-binary @card.svg \
      "$API/api/xmas/admin/finale/games/$ID/puzzles/star/picture?width=100"

`GET` on the same address returns the file, `DELETE` removes it. A game's `GET`
lists `pictures` by symbol (type, width, bytes), never the bytes. `PUT` of a
game's settings leaves pictures alone; taking a puzzle out removes its picture.
A picture can be replaced while its game runs: an open TV loads the new one.

## The size rule (cut the paper card to match)

`width` is a whole percent of the screen's width, 10 to 100 (default 100; kept
when a file is replaced without it).

    drawn width  = the smaller of: width% of the screen width,
                   or screen height x (picture width / picture height)
    drawn height = drawn width x (picture height / picture width)

It is centred on black, never cropped or stretched, with nothing over it. On a
16:9 TV a 16:9 picture at `width=100` fills the screen exactly, and at
`width=60` is 60% wide and 60% high. Measure on the real TV: some cut their
edges ("overscan"); turn that off in the TV's picture settings.

An SVG needs a `viewBox`, and is shown as an image: no scripts, and no outside
fonts or images (draw text as paths if the font matters).

## When the TV shows it

- The machine screen (every puzzle names a system): never by itself. The TV
  shows the machine from the start and after every solve, until one is picked.
- Any other puzzle step: the picture of its open, unsolved puzzle comes up by
  itself when that is the one puzzle open, 8 seconds after a solve.
- "On the TV", on `/play` and the Remote: "The machine", then each picture
  reached (any game). One tap picks; the one picked is marked.
- A pick lasts until another, something is solved, a game is started or started
  over, the status board is asked for, or the finale is turned off.
- A pick made during a repair animation or story screen takes effect after it.
  During a self-test it is refused; a test result stays until a pick or a solve.
- After the finale's last solve the phones have no "On the TV" and their picks
  are refused; the Remote still picks, and "The machine" brings back the closing
  screen.
- A solved puzzle with a repair animation shows that animation's last frame.
- While a picture is up the TV shows nothing else (no wrong-answer jeer, no
  no-signal mark).

A picture is reached once its game has begun (past getting ready) and its puzzle
is not waiting on others. Until then the TV is refused it at any address.
A player is told only of reached pictures, and is never served the file.

## Storage

In the game's settings (`settings.pictures.<symbol>`, base64), so no migration,
and database exports and backups carry them.
