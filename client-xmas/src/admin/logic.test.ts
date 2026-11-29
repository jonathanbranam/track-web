import { describe, it, expect } from 'vitest'
import { cleanBoxId, FAMILY, formatScanTime, giftChanges, isAdmin, parseTagInput, pickedPaper, urlCsv, urlText } from './logic'

const tags = [
  { publicId: 'abcd', url: 'https://xmas.branam.us/g/abcd' },
  { publicId: 'wxyz', url: 'https://xmas.branam.us/g/wxyz' },
]

describe('admin logic', () => {
  it('treats only user 1 as admin', () => {
    expect(isAdmin(1)).toBe(true)
    expect(isAdmin(2)).toBe(false)
    expect(isAdmin(null)).toBe(false)
  })

  it('offers each family member', () => {
    expect(FAMILY).toEqual(['Tiffany', 'Judah', 'Sam', 'Zeal', 'Esther', 'Josiah'])
  })

  it('lists one URL per line', () => {
    expect(urlText(tags)).toBe('https://xmas.branam.us/g/abcd\nhttps://xmas.branam.us/g/wxyz')
  })

  it('builds a CSV with a header row', () => {
    expect(urlCsv(tags)).toBe(
      'publicId,url\nabcd,https://xmas.branam.us/g/abcd\nwxyz,https://xmas.branam.us/g/wxyz\n'
    )
  })

  it('saves trimmed fields and clears blank ones', () => {
    expect(giftChanges({ recipient: null, note: ' Lego Castle ', paper: '  ' })).toEqual({
      recipient: null,
      note: 'Lego Castle',
      paper: null,
    })
  })

  it('matches a typed paper to the pick list, ignoring case', () => {
    expect(pickedPaper(['black trees', 'green trees'], ' Green Trees ')).toBe('green trees')
    expect(pickedPaper(['black trees'], 'black')).toBe('')
    expect(pickedPaper(['black trees'], '')).toBe('')
  })

  it('cleans a typed box ID', () => {
    expect(cleanBoxId(' ab c d ')).toBe('ABCD')
    expect(cleanBoxId('  ')).toBe('')
  })

  it('reads a bare tag ID, trimmed and lower-cased', () => {
    expect(parseTagInput('  AbC4 ')).toBe('abc4')
    expect(parseTagInput('wxyz')).toBe('wxyz')
  })

  it('reads a full tag URL, whatever its case or a trailing slash', () => {
    expect(parseTagInput('https://xmas.branam.us/g/abc4')).toBe('abc4')
    expect(parseTagInput(' HTTPS://XMAS.BRANAM.US/G/ABC4/ ')).toBe('abc4')
  })

  it('rejects anything that is neither an ID nor a tag URL', () => {
    expect(parseTagInput('')).toBeNull()
    expect(parseTagInput('   ')).toBeNull()
    expect(parseTagInput('ab cd')).toBeNull()
    expect(parseTagInput('http://xmas.branam.us/g/abc4')).toBeNull()
    expect(parseTagInput('https://example.com/g/abc4')).toBeNull()
    expect(parseTagInput('https://xmas.branam.us/g/abc4/extra')).toBeNull()
    expect(parseTagInput('https://xmas.branam.us/tags')).toBeNull()
  })

  it('shows scan times in Eastern', () => {
    expect(formatScanTime('2026-12-25T12:05:00.000Z')).toMatch(/Dec 25.*7:05\sAM/)
  })
})
