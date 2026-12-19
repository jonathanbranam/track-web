import { connList } from './connections/api'
import { snowList } from './snowflake/api'
import { gridGames, snowGames, wordGames, type DailyGame } from './unfinished'
import { wordList } from './words/api'

/** The player's daily games, game by game. One that is refused comes back empty. */
export async function dailyGames(viewAs?: number): Promise<Record<'words' | 'grids' | 'flakes', DailyGame[]>> {
  const [words, grids, flakes] = await Promise.all([
    wordList(viewAs).then((r) => wordGames(r.today, r.puzzles), () => []),
    connList(viewAs).then((r) => gridGames(r.puzzles), () => []),
    snowList(viewAs).then((r) => snowGames(r.puzzles), () => []),
  ])
  return { words, grids, flakes }
}
