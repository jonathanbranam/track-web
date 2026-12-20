import { describe, expect, it } from 'vitest'
import { cameraProblem } from './camera'

describe('a camera that does not start', () => {
  const named = (name: string) => Object.assign(new Error('x'), { name })

  it('says how to allow a refused one', () => {
    expect(cameraProblem(named('NotAllowedError'))).toContain('set Camera to Allow')
  })

  it('tells a missing one from any other failure', () => {
    expect(cameraProblem(named('NotFoundError'))).toContain("can't find a camera")
    expect(cameraProblem(named('NotReadableError'))).toContain('try again')
  })
})
