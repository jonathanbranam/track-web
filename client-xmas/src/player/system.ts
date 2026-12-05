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

export function statusPanels(stage: SystemPage['stage']): Panel[] {
  if (stage === 4) {
    return [
      { label: 'Recipient database', value: 'RESTORED' },
      { label: 'Tag registry', value: '100% recovered' },
      { label: 'Gift assignment', value: 'ONLINE' },
    ]
  }
  const values = {
    1: ['CORRUPTED', '61% recovered', 'DEGRADED', 'ERR 0x1225'],
    2: ['CORRUPTED', '34% recovered', '[PANEL FAILED]', 'ERR 0xDEAD'],
    3: ['SEIZED', '??% recovered', 'ACCESS DENIED', 'ERR 0xC01D'],
  }[stage]
  return ['Recipient database', 'Tag registry', 'Gift assignment', 'Last error'].map((label, i) => ({
    label,
    value: values[i],
    bad: true,
  }))
}
