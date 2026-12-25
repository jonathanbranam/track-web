import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'

// The production build doesn't follow imports (tsconfig.build.json, noResolve),
// so a file the server needs but `include` misses would only fail at startup.
const root = path.resolve(__dirname, '..')
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'build-server-'))

describe('build:server', () => {
  afterAll(() => fs.rmSync(out, { recursive: true, force: true }))

  it('emits every file the built server requires', () => {
    execFileSync(
      process.execPath,
      [require.resolve('typescript/bin/tsc'), '-p', 'tsconfig.build.json', '--outDir', out],
      { cwd: root },
    )
    const missing: string[] = []
    const visit = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name)
        if (entry.isDirectory()) visit(file)
        else {
          for (const [, target] of fs.readFileSync(file, 'utf8').matchAll(/require\("(\.[^"]*)"\)/g)) {
            const base = path.resolve(dir, target)
            const found = [base, `${base}.js`, path.join(base, 'index.js')]
              .some((p) => fs.existsSync(p) && fs.statSync(p).isFile())
            if (!found) missing.push(`${path.relative(out, file)} -> ${target}`)
          }
        }
      }
    }
    visit(out)
    expect(fs.existsSync(path.join(out, 'src/index.js'))).toBe(true)
    expect(missing).toEqual([])
  }, 60_000)
})
