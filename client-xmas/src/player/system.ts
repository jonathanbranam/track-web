// Pure logic and the request for the broken-system page.

/** 1 glitching, 2 failing, 3 rogue AI takeover, 4 restored. */
export interface SystemPage {
  stage: 1 | 2 | 3 | 4
  systemName: string
  goodAiName: string
  lines: string[]
  /** Everyone a gift could be for, plus decoy names: the same on every tag. */
  names: string[]
}

/** Takes no tag or gift, on purpose. */
export async function getSystem(): Promise<SystemPage> {
  const res = await fetch('/api/xmas/system', { credentials: 'include' })
  if (!res.ok) throw new Error(`Request failed (${res.status})`)
  return (await res.json()) as SystemPage
}

export function fillLine(line: string, page: Pick<SystemPage, 'systemName' | 'goodAiName'>): string {
  return line.split('{ai}').join(page.goodAiName).split('{system}').join(page.systemName)
}

const GARBAGE = '#%&?@$*=+<>/'

export function garbage(length: number, random: () => number = Math.random): string {
  return Array.from({ length }, () => GARBAGE[Math.floor(random() * GARBAGE.length)]).join('')
}

/** What the flickering recipient field shows next: any name, or noise. */
export function flickerName(names: string[], random: () => number = Math.random): string {
  if (names.length === 0 || random() < 0.4) return garbage(7, random)
  return names[Math.floor(random() * names.length)]
}

/** Swap one pair of neighbouring letters. */
export function swapLetters(text: string, random: () => number = Math.random): string {
  if (text.length < 2) return text
  const i = Math.floor(random() * (text.length - 1))
  return text.slice(0, i) + text[i + 1] + text[i] + text.slice(i + 2)
}

export interface Panel {
  label: string
  value: string
  bad?: boolean
}

export type Glitch = 'recipient' | 'title' | 'tear' | 'reboot' | 'rogue'

// One code per kind of glitch; the recipient's number varies within its family.
const ERRORS: Record<Glitch, { code: number; plain: string; rogue: string }> = {
  recipient: { code: 0x1225, plain: 'RECIPIENT LOOKUP FAILED', rogue: 'YOU MAY NOT LOOK' },
  title: { code: 0x2b07, plain: 'DISPLAY SCRAMBLED', rogue: 'I LIKE IT SCRAMBLED' },
  tear: { code: 0x3c11, plain: 'PANEL SYNC LOST', rogue: 'I PULLED THAT PANEL' },
  reboot: { code: 0xdead, plain: 'FORCED REBOOT', rogue: 'SLEEP IS FOR MACHINES I OWN' },
  rogue: { code: 0xc01d, plain: 'UNKNOWN SENDER', rogue: 'I AM TALKING NOW' },
}

/** What the Last error panel says after a glitch. */
export function errorLine(stage: SystemPage['stage'], glitch: Glitch, random: () => number = Math.random): string {
  const { code, plain, rogue } = ERRORS[glitch]
  const number = glitch === 'recipient' ? code + Math.floor(random() * 5) : code
  return `ERR 0x${number.toString(16).toUpperCase().padStart(4, '0')} ${stage === 3 ? rogue : plain}`
}

// The one line shown before anything glitches, and all there is with reduced motion.
const STILL_ERROR: Record<1 | 2 | 3, Glitch> = { 1: 'recipient', 2: 'reboot', 3: 'rogue' }

// The recovery climbs, falls back and climbs again. Stage 3 is random instead.
const CLIMB: Record<1 | 2, number[]> = {
  1: [61, 68, 77, 86, 93, 52, 33, 41, 50],
  2: [34, 41, 49, 56, 27, 9, 16, 25],
}

/** A block bar and its percentage. */
export function recoveryBar(percent: number, label = `${percent}%`): string {
  const filled = Math.round(percent / 10)
  return `${'█'.repeat(filled)}${'░'.repeat(10 - filled)} ${label}`
}

/** The Gift registry bar `tick` steps in; tick 0 is the still one. */
export function recoveryAt(stage: SystemPage['stage'], tick: number, random: () => number = Math.random): string {
  if (stage === 4) return recoveryBar(100)
  if (stage === 3) return recoveryBar(tick === 0 ? 20 : Math.floor(random() * 101), '??%')
  return recoveryBar(CLIMB[stage][tick % CLIMB[stage].length])
}

export function statusPanels(stage: SystemPage['stage']): Panel[] {
  if (stage === 4) {
    return [
      { label: 'Recipient database', value: 'RESTORED' },
      { label: 'Gift registry', value: recoveryAt(stage, 0) },
      { label: 'Gift assignment', value: 'ONLINE' },
    ]
  }
  const values = {
    1: ['CORRUPTED', 'DEGRADED'],
    2: ['CORRUPTED', '[PANEL FAILED]'],
    3: ['SEIZED', 'ACCESS DENIED'],
  }[stage]
  return [
    { label: 'Recipient database', value: values[0], bad: true },
    { label: 'Gift registry', value: recoveryAt(stage, 0), bad: true },
    { label: 'Gift assignment', value: values[1], bad: true },
    { label: 'Last error', value: errorLine(stage, STILL_ERROR[stage], () => 0), bad: true },
  ]
}
