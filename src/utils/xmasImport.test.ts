import { describe, it, expect } from 'vitest'
import { splitDuplicateGifts } from './xmasImport'

const gift = (note: string | null, recipient: string | null = null) => ({ note, recipient })
const isDuplicate = (a: ReturnType<typeof gift>, b: ReturnType<typeof gift>, admin: string | null = 'Jon B') =>
  splitDuplicateGifts([a], [b], admin).skipped.length === 1

describe('splitDuplicateGifts', () => {
  it('ignores case and surrounding spaces in name and recipient', () => {
    expect(isDuplicate(gift(' lego castle ', 'JUDAH'), gift('Lego Castle', ' Judah '))).toBe(true)
  })

  it('needs both name and recipient to match', () => {
    expect(isDuplicate(gift('Socks', 'Judah'), gift('Socks', 'Lola'))).toBe(false)
    expect(isDuplicate(gift('Socks', 'Judah'), gift('Hat', 'Judah'))).toBe(false)
  })

  it('treats the labels of one person as the same', () => {
    expect(isDuplicate(gift('Socks', 'Dad'), gift('Socks', 'jon b'))).toBe(true)
    expect(isDuplicate(gift('Socks', 'Jonathan'), gift('Socks', 'Dad'))).toBe(true)
    expect(isDuplicate(gift('Socks', 'Mom'), gift('Socks', 'Tiffany Branam'))).toBe(true)
    expect(isDuplicate(gift('Socks', 'Mom'), gift('Socks', 'Dad'))).toBe(false)
  })

  it('matches no recipient only with no recipient', () => {
    expect(isDuplicate(gift('Socks'), gift('Socks'))).toBe(true)
    expect(isDuplicate(gift('Socks'), gift('Socks', 'Judah'))).toBe(false)
    expect(isDuplicate(gift('Socks', 'Judah'), gift('Socks'))).toBe(false)
  })

  it('skips repeats within the same list, keeping the first', () => {
    const list = [gift('Socks', 'Dad'), gift('socks ', 'jonathan'), gift('Socks')]
    expect(splitDuplicateGifts(list, [], null)).toEqual({ added: [list[0], list[2]], skipped: [list[1]] })
  })
})
