import { describe, it, expect } from 'vitest'
import { ALL_GIFTS, blankTags, cleanBoxId, deleteBlankWarning, deleteWarning, familyNames, familyProblem, filterGifts, formatScanTime, giftChanges, giftsByRetired, isAdmin, NO_RECIPIENT, parseTagInput, personChoices, pickedPaper, retireWarning, urlCsv, urlText } from './logic'
import type { Gift } from './api'

const tags = [
  { publicId: 'abcd', url: 'https://xmas.branam.us/g/abcd' },
  { publicId: 'wxyz', url: 'https://xmas.branam.us/g/wxyz' },
]

describe('admin logic', () => {
  it('counts as blank only tags with no gift that are not retired', () => {
    const rows = [
      { id: 1, assigned: false, retired: false },
      { id: 2, assigned: true, retired: false },
      { id: 3, assigned: false, retired: true },
    ]
    expect(blankTags(rows).map((t) => t.id)).toEqual([1])
  })

  it('splits presents in use from retired ones', () => {
    const rows = [{ id: 1, retired: false }, { id: 2, retired: true }]
    expect(giftsByRetired(rows, false).map((g) => g.id)).toEqual([1])
    expect(giftsByRetired(rows, true).map((g) => g.id)).toEqual([2])
    expect(retireWarning({ boxId: 'WXYZ', note: null })).toContain('Box ID: WXYZ')
  })

  it('names what a delete will lose', () => {
    expect(deleteWarning('abcd', null)).toContain('never written to a sticker')
    const warning = deleteWarning('abcd', {
      boxId: 'WXYZ',
      note: 'blue sweater',
      scans: [{ userId: 2, userName: 'Sam', scannedAt: '2026-12-01T10:00:00.000Z' }],
    })
    expect(warning).toContain('Box ID: WXYZ')
    expect(warning).toContain('What it is: blue sweater')
    expect(warning).toContain('1 scan will be deleted')
    expect(deleteBlankWarning(12)).toContain('all 12 blank tags')
  })

  it('treats only user 1 as admin', () => {
    expect(isAdmin(1)).toBe(true)
    expect(isAdmin(2)).toBe(false)
    expect(isAdmin(null)).toBe(false)
  })

  it('names each family member once', () => {
    const players = [{ name: 'Sam', userId: 2 }, { name: 'Judah', userId: 3 }, { name: 'Sam', userId: 4 }]
    expect(familyNames({ groupFound: true, players })).toEqual(['Sam', 'Judah'])
    expect(familyNames(undefined)).toEqual([])
    expect(familyProblem({ groupFound: true, players })).toBeNull()
  })

  it('says why there is no family to offer', () => {
    expect(familyProblem({ groupFound: false, players: [] })).toBe('There is no group named "Branams".')
    expect(familyProblem({ groupFound: true, players: [] })).toMatch(/no members/)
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

  it('offers the family, then any other recipient on a gift, once each', () => {
    expect(personChoices(['Sam', 'Josiah'], ['Sam', null, 'Ada', 'Ada', 'Josiah'])).toEqual(['Sam', 'Josiah', 'Ada'])
  })

  describe('gift filter', () => {
    const gift = (over: Partial<Gift>): Gift => ({
      id: 1, publicId: 'abc4', boxId: 'K7M2', recipient: null, note: null, paper: null,
      url: 'https://xmas.branam.us/g/abc4', retired: false, scans: [], ...over,
    })
    const gifts = [
      gift({ id: 1, boxId: 'K7M2', publicId: 'abc4', recipient: 'Sam', note: 'Lego Castle', paper: 'Black Trees' }),
      gift({ id: 2, boxId: 'P3QR', publicId: 'wxyz', recipient: 'Judah', note: 'Socks', paper: 'Green Trees' }),
      gift({ id: 3, boxId: 'T9VB', publicId: 'mnpk', recipient: null, note: 'Train set', paper: null }),
    ]
    const ids = (list: Gift[]) => list.map((g) => g.id)

    it('shows every gift for All and only unassigned ones for No recipient', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, ''))).toEqual([1, 2, 3])
      expect(ids(filterGifts(gifts, NO_RECIPIENT, ''))).toEqual([3])
    })

    it('shows only the chosen person', () => {
      expect(ids(filterGifts(gifts, 'Judah', ''))).toEqual([2])
      expect(ids(filterGifts(gifts, 'Tiffany', ''))).toEqual([])
    })

    it('searches box ID, public ID, note, paper and recipient, ignoring case', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'k7m'))).toEqual([1])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'WXY'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'castle'))).toEqual([1])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'green'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'SAM'))).toEqual([1])
    })

    it('ignores surrounding spaces in the search and matches an empty one to all', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, '  socks  '))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, '   '))).toEqual([1, 2, 3])
    })

    it('combines the person and the text', () => {
      expect(ids(filterGifts(gifts, 'Sam', 'train'))).toEqual([])
      expect(ids(filterGifts(gifts, NO_RECIPIENT, 'train'))).toEqual([3])
      expect(ids(filterGifts(gifts, 'Judah', 'trees'))).toEqual([2])
    })
  })

  it('shows scan times in Eastern', () => {
    expect(formatScanTime('2026-12-25T12:05:00.000Z')).toMatch(/Dec 25.*7:05\sAM/)
  })
})
