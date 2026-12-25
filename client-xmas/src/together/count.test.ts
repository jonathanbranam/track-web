import { describe, expect, it } from 'vitest'
import { countAt } from './count'

describe('the countdown to OPEN', () => {
  it('says get ready, then 5 to 1 for a second each, then open', () => {
    expect([6000, 5001].map(countAt)).toEqual(['ready', 'ready'])
    expect([5000, 4001, 4000, 1000, 1].map(countAt)).toEqual([5, 5, 4, 1, 1])
    expect([0, -200].map(countAt)).toEqual(['open', 'open'])
  })
})
