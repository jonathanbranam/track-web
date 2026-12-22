import { describe, expect, it } from 'vitest'
import { signed } from './signed'

describe('signed', () => {
  it('puts a signature on its own line', () => {
    expect(signed('All mine. -RUDY')).toBe('All mine.\n-RUDY')
    expect(signed('Go get them. -ELF\nMore.')).toBe('Go get them.\n-ELF\nMore.')
  })
  it('leaves other dashes alone', () => {
    for (const text of ['Wait - no.', 'a -b', 'SELF-TEST', '-ELF', 'Minus -5']) expect(signed(text)).toBe(text)
  })
})
