import type { Puzzle } from './api'

export interface Message {
  from: string
  text: string
  rogue: boolean
}

const ELF_LINES = [
  'Nice work, everyone. Keep going.',
  'I am still here. We can do this together.',
  'Every gift you register helps.',
  'Look out for each other. Teamwork counts.',
  'You are doing great. Christmas is coming.',
]
const RESTORED_LINES = ['All systems restored. Thank you, everyone.', 'We did it. Merry Christmas!']

/** The `n`th message: Rudy and the good AI take turns, when Rudy has lines. */
export function messageAt(n: number, goodAiName: string, rudy: string[], restored: boolean): Message {
  const elf = restored ? RESTORED_LINES : ELF_LINES
  if (rudy.length && n % 2 === 0) return { from: 'Rudy', text: rudy[(n / 2) % rudy.length], rogue: true }
  return { from: goodAiName, text: elf[(rudy.length ? (n - 1) / 2 : n) % elf.length], rogue: false }
}

export function puzzleName({ kind, part }: Puzzle): string {
  if (kind === 'word') return 'Password'
  if (kind === 'snowflake') return 'Snowflake'
  return part ? `Connections ${part}` : 'Connections'
}

export const countdownWords = (daysLeft: number) => (daysLeft === 1 ? 'day until Christmas' : 'days until Christmas')

export const STATUS: Record<1 | 2 | 3 | 4, string> = {
  1: 'SYSTEM MALFUNCTION. Gift tracking is broken.',
  2: 'SYSTEM MALFUNCTION. Gift tracking is failing.',
  3: 'SYSTEM HIJACKED.',
  4: 'System restored.',
}
