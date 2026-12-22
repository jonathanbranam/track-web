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

- By itself: while the puzzle step is on the TV, the picture of its open,
  unsolved puzzle, only when that is the one puzzle open. With several open the
  TV stays on the systems list. After a solve the puzzle screen keeps the TV for
  8 seconds first.
- From a phone, "Pictures" on `/play` lists every picture reached; "Show it on
  the TV" puts one up and "Back to the systems" takes it off.
- From the Remote, "Pictures" lists every picture reached so far (any game);
  Show puts it on the TV, "Take the picture off the TV" puts the screen back.
- A choice, from a phone or the Remote, lasts until something is solved, a game is started or
  started over, the status board is asked for, or the finale is turned off.
- While a picture is up the TV shows nothing else (no wrong-answer jeer, no
  no-signal mark).

A picture is reached once its game has begun (past getting ready) and its puzzle
is not waiting on others. Until then the TV is refused it at any address.
A player is told only of reached pictures, and is never served the file.

## Storage

In the game's settings (`settings.pictures.<symbol>`, base64), so no migration,
and database exports and backups carry them.
