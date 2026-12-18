import { describe, expect, it } from 'vitest'
import { messageAt, puzzleName } from './logic'

describe('Terminal messages', () => {
  it('takes turns between Rudy and ELF, going round each list', () => {
    const said = [0, 1, 2, 3, 4].map((n) => messageAt(n, 'ELF', ['one', 'two'], false))
    expect(said.map((m) => m.from)).toEqual(['Rudy', 'ELF', 'Rudy', 'ELF', 'Rudy'])
    expect([said[0].text, said[2].text, said[4].text]).toEqual(['one', 'two', 'one'])
    expect(said[1].text).not.toBe(said[3].text)
  })

  it('is only ELF when Rudy has no lines', () => {
    expect([0, 1].map((n) => messageAt(n, 'ELF', [], false).from)).toEqual(['ELF', 'ELF'])
    expect(messageAt(7, 'ELF', [], true).text).toBeTruthy()
  })
})

describe('puzzle names', () => {
  it('numbers grids only when there are several', () => {
    expect(puzzleName({ kind: 'connections', part: null, solvers: [] })).toBe('Connections')
    expect(puzzleName({ kind: 'connections', part: 2, solvers: [] })).toBe('Connections 2')
    expect(puzzleName({ kind: 'word', part: null, solvers: [] })).toBe('Password')
  })
})
