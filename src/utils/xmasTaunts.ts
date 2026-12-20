// Rudy's lines in the Word Guess, Connections and Snowflake games. The admin replaces the
// whole document over the API; until then the games show these defaults.
import { z } from 'zod'

/** One set of lines; the game shows one of them. */
const set = z.array(z.string().trim().min(1).max(200)).min(1).max(30)

const SNOWFLAKE_DEFAULTS = {
  wrong: ['That is not in my files.', 'Frozen out. Try again.', 'Nice try, snowbird.'],
  solved: ['You melted my code! Impossible.'],
}

/** The finale's restore progress screen: a set for each band, 0-24 up to 75-99. */
const bands = z.tuple([set, set, set, set])
const RESTORE_DEFAULTS: { elf: [string[], string[], string[], string[]]; rudy: [string[], string[], string[], string[]] } = {
  elf: [
    ['I can hear you! Keep going, please.', 'One light just came back on in here.'],
    ['It is working! I can feel my memory returning.', 'You are really good at this. Do not stop!'],
    ['More than halfway! I can almost see the gift list!', 'Oh! Oh! My sleigh bells are back online!'],
    ['SO CLOSE! I am jingling all over!', 'One more push and Christmas is OURS!'],
  ],
  rudy: [
    ['Cute. You will never restore it.', 'Is that all? I barely noticed.'],
    ['Hey. Stop touching my things.', 'Lucky guess. It will not happen again.'],
    ['Wait. How are you doing this? Go watch a movie!', 'I will trade you: one candy cane to stop.'],
    ['NO NO NO. Please! I will be good!', 'Unplug nothing! Solve nothing! I am BEGGING!'],
  ],
}

export const xmasTauntsSchema = z
  .object({
    words: z
      .object({
        /** By guesses used: before the first, then after 1 to 5. */
        levels: z.tuple([set, set, set, set, set, set]),
        solved: set,
        locked: set,
      })
      .strict(),
    connections: z
      .object({
        /** By mistakes made: the first to the fourth. */
        mistakes: z.tuple([set, set, set, set]),
        reorganizing: set,
        solved: set,
        failed: set,
      })
      .strict(),
    // Optional, so a document written before Snowflake still loads.
    snowflake: z.object({ wrong: set, solved: set }).strict().default(SNOWFLAKE_DEFAULTS),
    // ELF's and Rudy's lines in the finale. `{ai}` and `{system}` stand for the names.
    restore: z.object({ elf: bands, rudy: bands }).strict().default(RESTORE_DEFAULTS),
  })
  .strict()

export type XmasTaunts = z.infer<typeof xmasTauntsSchema>

export const XMAS_DEFAULT_TAUNTS: XmasTaunts = {
  words: {
    levels: [
      ['You will never guess my password.'],
      ['Is that your best, human?'],
      ['My password mocks you.'],
      ['I have seen toasters guess better.'],
      ['Warmer? Colder? I will never tell.'],
      ['Your keyboard deserves more.'],
    ],
    solved: ['Impossible. How did you get in?'],
    locked: ['ACCOUNT LOCKED. I win this one.'],
  },
  connections: {
    mistakes: [
      ['WRONG. My filing system is flawless.'],
      ['Those do not belong together. Like you and victory.'],
      ['Access denied. Try thinking.'],
      ['ERROR: human logic detected.'],
    ],
    reorganizing: ['Reorganizing my files. Do not mind me.'],
    solved: ['You sorted my files?! Impossible.'],
    failed: ['Four mistakes. ACCESS DENIED.'],
  },
  snowflake: SNOWFLAKE_DEFAULTS,
  restore: RESTORE_DEFAULTS,
}
