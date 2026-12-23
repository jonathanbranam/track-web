// MEMORY's page on the TV: the machine's six memory modules (or as many as the
// game has), large, as the other systems have a page. Drawn here, so there is no
// file to upload. The modules carry no names or numbers, which would give the
// order away.
import type { IXmasFinaleRepository, XmasFinaleGame } from '../repositories/interfaces'
import { gettingReady, type PlayContext } from './xmasFinaleKinds'
import { orderState } from './xmasScanOrder'

/** The name its page goes by, among the puzzles' symbols. */
export const MEMORY_PICTURE = 'memory'

/** The finale's memory step: a scan-in-order game that repairs MEMORY. */
export const isMemoryGame = (game: XmasFinaleGame) =>
  game.kind === 'scan-order' && (game.settings as { system?: string }).system?.toUpperCase() === 'MEMORY'

const begun = (game: XmasFinaleGame) => !!game.run && game.run.status !== 'skipped' && !gettingReady(game)

/** From the start of the repairs: once any puzzle step, or the memory step itself, has begun. */
export const memoryReached = (finale: IXmasFinaleRepository, game: XmasFinaleGame) =>
  game.run?.status !== 'skipped' && (begun(game) || finale.listGames().some((g) => g.kind === 'puzzle' && begun(g)))

const FONT = 'font-family="Liberation Sans, Arial, Helvetica, sans-serif" font-weight="700" text-anchor="middle"'

function svg(total: number, out: number, solved: boolean) {
  const gap = Math.min(270, 1680 / total)
  const width = gap * 0.74
  const modules = Array.from({ length: total }, (_, i) => {
    const dark = !solved && i < out
    const color = solved ? '#39ff6e' : dark ? '#3b394d' : '#ff4d3d'
    const fill = solved ? '#134226' : dark ? '#0b0a12' : '#5a1218'
    const x = 960 - (total * gap) / 2 + i * gap + (gap - width) / 2
    const glow = dark ? '' : `<rect class="glow" style="animation-delay:-${(i * 0.37).toFixed(2)}s" x="${x - 14}" y="286" width="${width + 28}" height="568" rx="34" fill="none" stroke="${color}" stroke-width="22"/>`
    const chips = [360, 480, 600, 720].map((y) => `<rect x="${x + width * 0.2}" y="${y}" width="${width * 0.6}" height="56" rx="8" fill="${color}"/>`).join('')
    const pins = [0.12, 0.36, 0.6, 0.84].map((at) => `<rect x="${x + width * at - 8}" y="842" width="20" height="62" fill="#6b6880"/>`).join('')
    return `${pins}${glow}<rect x="${x}" y="300" width="${width}" height="540" rx="24" fill="${fill}" stroke="${color}" stroke-width="10"/>${chips}`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080" width="1920" height="1080"><style>.glow{opacity:.35;animation:glow 2.6s ease-in-out infinite}@keyframes glow{50%{opacity:.08}}@media (prefers-reduced-motion:reduce){.glow{animation:none}}</style><rect width="1920" height="1080" fill="#0b0a12"/><text x="960" y="95" font-size="44" letter-spacing="10" fill="#8d8aa5" ${FONT}>GIFTNET</text><text x="960" y="180" font-size="76" fill="#ffd34d" ${FONT}>MEMORY</text>${modules}<text x="960" y="1010" font-size="56" fill="${solved ? '#39ff6e' : '#ff4d3d'}" ${FONT}>${solved ? 'OK' : 'FAULT'}</text></svg>`
}

export function memoryPicture(ctx: PlayContext) {
  const { items, right } = orderState(ctx)
  const solved = ctx.game.run?.status === 'solved'
  const out = ctx.game.run ? right : 0
  return {
    type: 'image/svg+xml' as const,
    data: Buffer.from(svg(items.length, out, solved)).toString('base64'),
    width: 100,
    v: `modules-${items.length}-${out}${solved ? '-ok' : ''}`,
  }
}
