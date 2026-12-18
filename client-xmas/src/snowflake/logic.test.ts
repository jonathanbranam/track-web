import { describe, it, expect } from 'vitest'
import { rudyShuffles } from './logic'

describe("Rudy's idle shuffle of the snowflake", () => {
  it('runs on an unsolved puzzle', () => {
    expect(rudyShuffles({ solved: false, easier: false })).toBe(true)
  })

  it('never runs for a player in easier mode', () => {
    expect(rudyShuffles({ solved: false, easier: true })).toBe(false)
  })

  it('stops once solved', () => {
    expect(rudyShuffles({ solved: true, easier: false })).toBe(false)
  })
})
