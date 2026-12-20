// The Decoder's card set (openspec/specs/xmas-gifts, "Decoder"): the one place
// that says which recognition file the camera page loads and what each card in it
// shows. The letters stay on the server: never copy them into a client, a static
// file or a doc.
export const XMAS_DECODER = {
  /** It opens for a player who has solved all of this day's games. */
  day: '2026-12-21',
  /** Served as it is from client-xmas/public. */
  cards: '/mindar/cards.mind',
  /** By the card's place in the recognition file. */
  letters: ['W', 'R', 'E', 'A', 'T', 'H'],
}
