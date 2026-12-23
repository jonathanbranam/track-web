// What a broken part shows, one frame at a time: random, and never a puzzle's
// reading. The POWER display never spells a digit, so it can show neither the
// score as it reads now nor the right one, and the lamps are never near the
// pattern of the ones that are really dead. Pure: the same number, the same frame.

export const SCORE_FRAME_MS = 360
export const LAMP_FRAME_MS = 450

// The playfield's lamps: x, y, shape.
export const LAMPS: [number, number, 'o' | 'O' | 's' | 'd' | 't' | '*'][] = [
  [160, 72, 'o'], [215, 72, 'o'], [270, 72, 'o'],
  [125, 150, 'O'], [215, 178, 'O'], [305, 150, 'O'],
  [42, 215, 's'], [42, 257, 's'], [42, 299, 's'], [42, 341, 's'],
  [376, 215, 'd'], [376, 262, 'd'], [376, 309, 'd'],
  [215, 246, 't'], [190, 288, 't'], [240, 288, 't'], [165, 330, 't'], [215, 330, 't'], [265, 330, 't'],
  [110, 238, '*'], [320, 238, '*'],
  [125, 386, 'o'], [185, 386, 'o'], [245, 386, 'o'], [305, 386, 'o'],
  [88, 440, 'd'], [342, 440, 'd'],
  [215, 428, 'o'], [215, 472, 'o'], [215, 522, 'o'],
]

/** A number from 0 up to 1 that looks random and is fixed by its arguments. */
function chance(a: number, b: number) {
  let t = (Math.imul(a + 1, 0x6d2b79f5) ^ Math.imul(b + 1, 0x9e3779b1)) >>> 0
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const SEGMENT_KEYS = 'abcdefg'
// Every way a seven-segment digit is written, 0 to 9.
export const DIGITS = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'cdefg', 'abc', 'abcf', 'abcdefg', 'abcdfg', 'abcfg']

/** The lit segments of each of the three digits: a jumble, a dropout or a blackout. */
export function scoreFrame(frame: number): [string, string, string] {
  if (chance(frame, 1) < 0.09) return ['', '', '']
  const digit = (place: number) => {
    if (chance(frame, 10 + place) < 0.12) return ''
    for (let salt = 0; salt < 20; salt++) {
      const lit = [...SEGMENT_KEYS].filter((_, k) => chance(frame, 100 + place * 200 + salt * 7 + k) < 0.45).join('')
      if (lit.length >= 2 && !DIGITS.includes(lit)) return lit
    }
    return 'adg'
  }
  return [digit(0), digit(1), digit(2)]
}

// The lamps that are really still lit, as in the lamps' picture
// (scripts/xmas-finale/tv-lamps.svg). Only here to be kept away from: never drawn.
const STILL_LIT = new Set(
  ['125,150', '42,215', '42,299', '42,341', '376,215', '376,309', '320,238', '240,288', '215,330', '88,440', '215,428', '215,472']
)
const DEAD = LAMPS.map(([x, y]) => !STILL_LIT.has(`${x},${y}`))

/** Which of `LAMPS` are lit: some that are really dead, and not all that are really lit. */
export function lampFrame(frame: number): boolean[] {
  for (let salt = 0; salt < 20; salt++) {
    const lit = LAMPS.map((_, i) => chance(frame, 1000 + salt * 101 + i) < 0.4)
    const wrong = lit.filter((on, i) => on && DEAD[i]).length
    const missing = lit.filter((on, i) => !on && !DEAD[i]).length
    if (wrong >= 4 && missing >= 4) return lit
  }
  return DEAD.slice()
}
