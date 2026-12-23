export interface BannersShown {
  /** The box that sends a wandering player to /play. */
  finale: boolean
  /** NewBanner: presents, answers waiting, new clues and games. */
  news: boolean
}

/**
 * While the finale is on a player gets only the finale's banner. `finale` is
 * undefined until the server has said, and a player is shown nothing till then.
 */
export function bannersShown(
  { pathname, admin, viewingAs, finale }: { pathname: string; admin: boolean; viewingAs: boolean; finale: boolean | undefined }
): BannersShown {
  const onPlay = pathname === '/play'
  const player = !admin || viewingAs
  return {
    finale: !admin && !!finale && !onPlay,
    news: !onPlay && (!player || finale === false),
  }
}
