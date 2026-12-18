// The "broken gift system" page players see after a scan: its editable settings
// and which stage a date falls in. Nothing here knows about any gift.

export const XMAS_STAGES = [1, 2, 3, 4] as const
/** 1 glitching, 2 failing, 3 rogue AI takeover, 4 restored. */
export type XmasStage = (typeof XMAS_STAGES)[number]

/** What players get: the gift page and scan counts, also the games and clues, or present opening. */
export const XMAS_PHASES = ['prelaunch', 'live', 'opening'] as const
export type XmasPhase = (typeof XMAS_PHASES)[number]

/** Color themes of the player screens. */
export const XMAS_THEMES = ['crt-red', 'crt', 'christmas'] as const
export type XmasTheme = (typeof XMAS_THEMES)[number]

export interface XmasSystemSettings {
  phase: XmasPhase
  theme: XmasTheme
  systemName: string
  goodAiName: string
  /** Eastern YYYY-MM-DD on which stages 2 and 3 begin. Stage 1 runs until the first. */
  stageDates: { failing: string; takeover: string }
  /** The admin's "Restore the system" switch: stage 4. No date ever sets it. */
  restored: boolean
  /** Rogue AI lines for stages 1 to 3. `{ai}` and `{system}` stand for the names. */
  lines: { 1: string[]; 2: string[]; 3: string[] }
  /** Extra names the flickering Recipient field cycles through. Never recipients. */
  decoyNames: string[]
}

export const XMAS_SYSTEM_DEFAULTS: XmasSystemSettings = {
  phase: 'prelaunch',
  theme: 'crt-red',
  systemName: 'GIFTNET',
  goodAiName: 'ELF',
  stageDates: { failing: '2026-12-13', takeover: '2026-12-20' },
  restored: false,
  lines: {
    1: [],
    2: ['Still trying, {ai}? Adorable.', 'I moved a few records. You will not mind.'],
    3: ['{system} belongs to me now.', 'Give up, {ai}. Christmas is cancelled.', 'I see every gift you register.'],
  },
  decoyNames: [
    'Grandma', 'Linda', 'Robert', 'Hal', 'Santa', 'Mrs. Claus', 'Rudolph', 'Frosty', 'Jack Frost', 'Krampus',
    'The Grinch', 'Tiny Tim', 'Ebenezer', 'An Elf', 'Skynet', 'Clippy', 'root', 'admin', 'NULL', 'undefined',
    'ERROR', '???',
  ],
}

/** `today` and the dates are YYYY-MM-DD, so they compare as strings. */
export function xmasStage(today: string, { stageDates: dates, restored }: XmasSystemSettings): XmasStage {
  if (restored) return 4
  if (today >= dates.takeover) return 3
  if (today >= dates.failing) return 2
  return 1
}
