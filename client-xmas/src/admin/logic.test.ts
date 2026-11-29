import { describe, it, expect } from 'vitest'
import { cleanBoxId, FAMILY, formatScanTime, isAdmin, urlCsv, urlText } from './logic'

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
    expect(FAMILY).toEqual(['Tiffany', 'Judah', 'Sam', 'Zeal', 'Esther'])
  })

  it('lists one URL per line', () => {
    expect(urlText(tags)).toBe('https://xmas.branam.us/g/abcd\nhttps://xmas.branam.us/g/wxyz')
  })

  it('builds a CSV with a header row', () => {
    expect(urlCsv(tags)).toBe(
      'publicId,url\nabcd,https://xmas.branam.us/g/abcd\nwxyz,https://xmas.branam.us/g/wxyz\n'
    )
  })

  it('cleans a typed box ID', () => {
    expect(cleanBoxId(' ab c d ')).toBe('ABCD')
    expect(cleanBoxId('  ')).toBe('')
  })

  it('shows scan times in Eastern', () => {
    expect(formatScanTime('2026-12-25T12:05:00.000Z')).toMatch(/Dec 25.*7:05\sAM/)
  })
})
