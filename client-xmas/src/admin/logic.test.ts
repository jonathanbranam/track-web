import { describe, it, expect, vi } from 'vitest'
import { parseClueInput, splitIds, retryQuietly, ALL_GIFTS, NOT_UNDER_TREE, filterByStatus, parseImport, pickOrder, statusLabel, statusPillClass, STATUSES, tagCopyText, blankTags, deleteBlankWarning, deleteWarning, familyNames, familyProblem, filterGifts, editDistance, typoLimit, normalizeText, formatScanTime, giftChanges, giftsByRetired, isAdmin, NO_RECIPIENT, paperOptions, parseTagInput, personChoices, pickedPaper, retireWarning, retiredParam, statusParam, urlCsv, urlText, importSummary, boxLabel, openAfterChoices, changeBoxIdQuestion, similarWarning } from './logic'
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
    expect(deleteBlankWarning(12)).toContain('all 12 unwritten tags')
  })

  it('treats only user 1 as admin', () => {
    expect(isAdmin(1)).toBe(true)
    expect(isAdmin(2)).toBe(false)
    expect(isAdmin(null)).toBe(false)
  })

  it('names each family member once', () => {
    const players = [{ name: 'Sam', userId: 2 }, { name: 'Judah', userId: 3 }, { name: 'Sam', userId: 4 }]
    expect(familyNames({ groupFound: true, players, recipients: [] })).toEqual(['Sam', 'Judah'])
    expect(familyNames(undefined)).toEqual([])
    expect(familyProblem({ groupFound: true, players, recipients: [] })).toBeNull()
  })

  it('says why there is no family to offer', () => {
    expect(familyProblem({ groupFound: false, players: [], recipients: [] })).toBe('There is no group named "Branams".')
    expect(familyProblem({ groupFound: true, players: [], recipients: [] })).toMatch(/no members/)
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
    expect(giftChanges({ recipient: null, note: ' Lego Castle ', paper: '  ', status: 'ordered', notes: ' ', size: 'M', openAfter: 7 })).toEqual({
      recipient: null,
      note: 'Lego Castle',
      paper: null,
      status: 'ordered',
      notes: null,
      size: 'M',
      openAfter: 7,
    })
  })

  it('offers every other gift to open after, by box ID, retired last', () => {
    const gifts = [
      { id: 1, boxId: 'WXYZ', paper: null, retired: false },
      { id: 2, boxId: 'ABCD', paper: 'mario santa', retired: true },
      { id: 3, boxId: 'MNPK', paper: 'pastel trees', retired: false },
    ]
    expect(openAfterChoices(gifts).map((g) => g.id)).toEqual([3, 1, 2])
    expect(openAfterChoices(gifts, 3).map((g) => g.id)).toEqual([1, 2])
    expect(gifts.map(boxLabel)).toEqual(['WXYZ, no paper', 'ABCD, mario santa (retired)', 'MNPK, pastel trees'])
  })

  it('matches a typed paper to the pick list, ignoring case', () => {
    expect(pickedPaper(['black trees', 'green trees'], ' Green Trees ')).toBe('green trees')
    expect(pickedPaper(['black trees'], 'black')).toBe('')
    expect(pickedPaper(['black trees'], '')).toBe('')
  })

  it('keeps a current paper that is not on the pick list', () => {
    expect(paperOptions(['black trees'], 'gold star')).toEqual(['black trees', 'gold star'])
    expect(paperOptions(['black trees'], 'Black Trees')).toEqual(['black trees'])
    expect(paperOptions(['black trees'], ' ')).toEqual(['black trees'])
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
      url: 'https://xmas.branam.us/g/abc4', retired: false, scans: [], status: 'wrapped', notes: null, openWith: [], size: null, openAfter: null, openedAt: null, openedBy: null, openedByName: null, unlockedAt: null, ...over,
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
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'k7m2'))).toEqual([1])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'WXYZ'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'castle'))).toEqual([1])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'green'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'SAM'))).toEqual([1])
    })

    it('ignores surrounding spaces in the search and matches an empty one to all', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, '  socks  '))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, '   '))).toEqual([1, 2, 3])
    })

    it('matches box and tag IDs exactly only, never a part or a typo', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'k7m'))).toEqual([])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'k7m3'))).toEqual([])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'wxy'))).toEqual([])
    })

    it('forgives typos by word length: 1 from 4 letters, 2 from 8, none under 4', () => {
      expect([typoLimit('abc'), typoLimit('abcd'), typoLimit('abcdefg'), typoLimit('abcdefgh')]).toEqual([0, 1, 1, 2])
      expect(editDistance('sock', 'scok')).toBe(1)
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'sokcs'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'sox'))).toEqual([])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'sxxks'))).toEqual([])
      const long = [gift({ id: 9, note: 'Skateboard' })]
      expect(ids(filterGifts(long, ALL_GIFTS, 'skatebord'))).toEqual([9])
      expect(ids(filterGifts(long, ALL_GIFTS, 'skatbord'))).toEqual([9])
      expect(ids(filterGifts(long, ALL_GIFTS, 'skatbrd'))).toEqual([])
    })

    it('ignores case, punctuation and accents', () => {
      expect(normalizeText('  One-Punch, Caf\u00e9! ')).toBe('one punch cafe')
      expect(ids(filterGifts([gift({ id: 5, note: 'Caf\u00e9 set' })], ALL_GIFTS, 'cafe'))).toEqual([5])
    })

    it('matches "one punch", "one-punch" and "onepunch" against each other', () => {
      const hyphen = gift({ id: 1, boxId: 'AAAA', publicId: 'aaa1', note: 'One-Punch Man poster' })
      const joined = gift({ id: 2, boxId: 'BBBB', publicId: 'bbb1', note: 'Onepunch figure' })
      const spaced = gift({ id: 3, boxId: 'CCCC', publicId: 'ccc1', note: 'one punch mug' })
      const all = [hyphen, joined, spaced]
      for (const q of ['one punch', 'one-punch', 'onepunch']) {
        expect(ids(filterGifts(all, ALL_GIFTS, q)).sort()).toEqual([1, 2, 3])
      }
    })

    it('needs every word to match, in any field', () => {
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'socks judah'))).toEqual([2])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'socks sam'))).toEqual([])
      expect(ids(filterGifts(gifts, ALL_GIFTS, 'trees judah'))).toEqual([2])
    })

    it('ranks exact, then word start, then inside a word, then typo; ties keep their order', () => {
      const list = [
        gift({ id: 1, boxId: 'AAAA', publicId: 'aaa1', note: 'Sokcs' }),
        gift({ id: 2, boxId: 'BBBB', publicId: 'bbb1', note: 'Sunsocks' }),
        gift({ id: 3, boxId: 'CCCC', publicId: 'ccc1', note: 'Socksy things' }),
        gift({ id: 4, boxId: 'DDDD', publicId: 'ddd1', note: 'Socks' }),
        gift({ id: 5, boxId: 'EEEE', publicId: 'eee1', note: 'Socks' }),
      ]
      expect(ids(filterGifts(list, ALL_GIFTS, 'socks'))).toEqual([4, 5, 3, 2, 1])
    })

    it('puts the gift whose box ID or tag ID equals the query first', () => {
      const list = [gift({ id: 1, note: 'Notes on wxyz' }), gift({ id: 2, boxId: 'P3QR', publicId: 'wxyz', note: 'Socks' })]
      expect(ids(filterGifts(list, ALL_GIFTS, 'wxyz'))).toEqual([2, 1])
      expect(ids(filterGifts(list, ALL_GIFTS, 'p3qr'))).toEqual([2])
    })

    it('combines the person and the text', () => {
      expect(ids(filterGifts(gifts, 'Sam', 'train'))).toEqual([])
      expect(ids(filterGifts(gifts, NO_RECIPIENT, 'train'))).toEqual([3])
      expect(ids(filterGifts(gifts, 'Judah', 'trees'))).toEqual([2])
    })
  })

  it('sorts gifts to pick: untagged by status, then tagged, never retired', () => {
    const g = (id: number, status: Gift['status'], publicId: string | null, retired = false) => ({ id, status, publicId, retired })
    const rows = [
      g(1, 'in_hand', 'abcd'), g(2, 'not_purchased', null), g(3, 'ordered', null), g(4, 'in_hand', null),
      g(5, 'delivered', null), g(6, 'in_hand', null, true), g(7, 'under_tree', null),
    ]
    expect(pickOrder(rows).map((r) => r.id)).toEqual([4, 5, 3, 2, 7, 1])
  })

  it('drops the protocol for NFC Tools', () => {
    expect(tagCopyText('https://xmas.branam.us/g/abcd')).toBe('xmas.branam.us/g/abcd')
  })

  it('filters by status', () => {
    const rows = [{ status: 'ordered' as const }, { status: 'in_hand' as const }]
    expect(filterByStatus(rows, ALL_GIFTS)).toHaveLength(2)
    expect(filterByStatus(rows, 'in_hand')).toEqual([rows[1]])
    expect(statusLabel('under_tree')).toBe('Under the tree')
  })

  it('filters to every gift not under the tree, and keeps that choice in the URL', () => {
    const rows = [
      { status: 'not_purchased' as const }, { status: 'ordered' as const }, { status: 'under_tree' as const },
      { status: 'wrapped' as const },
    ]
    expect(filterByStatus(rows, NOT_UNDER_TREE).map((r) => r.status)).toEqual(['not_purchased', 'ordered', 'wrapped'])
    expect(filterByStatus([{ status: 'under_tree' as const }], NOT_UNDER_TREE)).toEqual([])
    expect(statusParam(NOT_UNDER_TREE)).toBe(NOT_UNDER_TREE)
  })

  it('gives every status its own pill colour', () => {
    const pills = STATUSES.map((s) => statusPillClass(s.value))
    expect(new Set(pills).size).toBe(STATUSES.length)
  })

  it('reads an import file as a list', () => {
    expect(parseImport('[{"name":"Socks"}]')).toEqual([{ name: 'Socks' }])
    expect(() => parseImport('nope')).toThrow('Not valid JSON')
    expect(() => parseImport('{"name":"Socks"}')).toThrow('list of gifts')
  })

  it('shows scan times in Eastern', () => {
    expect(formatScanTime('2026-12-25T12:05:00.000Z')).toMatch(/Dec 25.*7:05\sAM/)
  })
})

describe('importSummary', () => {
  it('counts what was added and skipped', () => {
    expect(importSummary(1, 0)).toBe('Added 1 gift')
    expect(importSummary(0, 1)).toBe('Added 0 gifts, skipped 1 duplicate')
    expect(importSummary(2, 3)).toBe('Added 2 gifts, skipped 3 duplicates')
  })
})

describe('retryQuietly', () => {
  it('retries after delays and reports success or failure', async () => {
    vi.useFakeTimers()
    try {
      let calls = 0
      const flaky = retryQuietly(() => (++calls < 2 ? Promise.reject(new Error('x')) : Promise.resolve()))
      await vi.advanceTimersByTimeAsync(1000)
      expect(await flaky).toBe(true)
      expect(calls).toBe(2)

      calls = 0
      const dead = retryQuietly(() => (calls++, Promise.reject(new Error('x'))))
      await vi.advanceTimersByTimeAsync(2000)
      expect(await dead).toBe(false)
      expect(calls).toBe(3)
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('URL params for the Gifts list', () => {
  it('reads a known status and falls back to All for a missing or unknown one', () => {
    expect(statusParam('ordered')).toBe('ordered')
    expect(statusParam('under_tree')).toBe('under_tree')
    expect(statusParam(ALL_GIFTS)).toBe(ALL_GIFTS)
    expect(statusParam(null)).toBe(ALL_GIFTS)
    expect(statusParam('nonsense')).toBe(ALL_GIFTS)
  })

  it('turns Show retired on only for retired=1', () => {
    expect(retiredParam('1')).toBe(true)
    expect(retiredParam(null)).toBe(false)
    expect(retiredParam('0')).toBe(false)
    expect(retiredParam('true')).toBe(false)
  })
})

describe('parseClueInput', () => {
  it('takes a bare ID or a /c/ link, never a gift link', () => {
    expect(parseClueInput(' DJXA ')).toBe('djxa')
    expect(parseClueInput('https://xmas.branam.us/c/djxa')).toBe('djxa')
    expect(parseClueInput('xmas.branam.us/c/djxa')).toBe('djxa')
    expect(parseClueInput('https://xmas.branam.us/g/djxa')).toBeNull()
  })
})

describe('chosen IDs', () => {
  it('reads an ID with a dash, bare or as its link', () => {
    for (const typed of ['Rudy-Star-1', 'https://xmas.branam.us/g/RUDY-STAR-1/']) expect(parseTagInput(typed)).toBe('rudy-star-1')
    for (const typed of ['rudy-star-1', 'xmas.branam.us/c/Rudy-Star-1']) expect(parseClueInput(typed)).toBe('rudy-star-1')
    expect(parseTagInput('rudy_star')).toBeNull()
  })

  it('splits typed IDs at lines, spaces and commas', () => {
    expect(splitIds(' star-1, star2\nstar3 ,\n\n')).toEqual(['star-1', 'star2', 'star3'])
    expect(splitIds('  ')).toEqual([])
  })
})

describe('box ID questions', () => {
  const similar = [{ id: 'STAR', what: 'a box ID' }]

  it('names each look-alike and what has it', () => {
    expect(similarWarning(' stab ', [...similar, { id: '5TAB', what: 'a gift tag' }])).toBe(
      'STAB is easy to misread as STAR (a box ID) and 5TAB (a gift tag).'
    )
  })

  it('asks once about a change, warning included', () => {
    expect(changeBoxIdQuestion('ABCD', 'wxyz', [])).toBe(
      'Change box ID ABCD to WXYZ? Write the new ID on the box: the old one will stop working.'
    )
    expect(changeBoxIdQuestion('ABCD', 'stab', similar)).toBe(
      'Change box ID ABCD to STAB? STAB is easy to misread as STAR (a box ID). Write the new ID on the box: the old one will stop working.'
    )
  })
})
