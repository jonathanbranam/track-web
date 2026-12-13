// Runs scripts/build-deploy.sh in a scratch directory with npm, git, caddy and pm2
// replaced by stubs, and checks that the served client-*/dist folders are never
// emptied or half-written. PATH holds only the stubs and the system bins, so a
// real pm2 or npm cannot be reached.
import { spawnSync } from 'child_process'
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'fs'
import { tmpdir } from 'os'
import { join, resolve } from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const SCRIPT = resolve(__dirname, '../../scripts/build-deploy.sh')
const APPS = ['time', 'watch', 'proto', 'trips', 'play', 'games', 'admin', 'me', 'home', 'talks', 'xmas']

let dir: string

// Appends to violations if any live dist that had a build no longer holds a whole one.
const CHECK_LIVE = `check_live() {
  for d in "$APP_DIR"/client-*; do
    if [ -f "$d/had-dist" ] && ! grep -qx done "$d/dist/index.html" 2>/dev/null; then
      echo "$1: $d" >> "$APP_DIR/violations"
    fi
  done
}`

const STUBS: Record<string, string> = {
  // A client build empties its output folder as vite does, writes a partial page,
  // checks the live folders mid-build, then finishes it (or fails, for FAIL_APP).
  // Both forms are understood: \`run build -w client-x -- --outDir y\` and
  // \`run build:x\`, which builds straight into dist.
  npm: `${CHECK_LIVE}
echo "npm $*" >> "$APP_DIR/calls"
if [ "$1" = install ]; then exit 0; fi
if [ "$2" = build:server ]; then [ "$FAIL_APP" = server ] && exit 1; exit 0; fi
case "$2" in
  build) ws=$4; out=$APP_DIR/$ws/$7; [ "$6" = --outDir ] && [ -n "$7" ] || exit 2 ;;
  build:*) ws=client-\${2#build:}; out=$APP_DIR/$ws/dist ;;
  *) exit 2 ;;
esac
rm -rf "$out"; mkdir -p "$out"
check_live "while building $ws"
[ "$ws" = "client-$EMPTY_APP" ] && exit 0
echo partial > "$out/index.html"
[ "$ws" = "client-$FAIL_APP" ] && exit 1
echo done > "$out/index.html"
echo new > "$out/marker"`,
  git: `case "$1" in rev-parse) echo abc1234 ;; log) echo 2026-01-01T00:00:00Z ;; esac`,
  caddy: `echo "caddy $*" >> "$APP_DIR/calls"`,
  pm2: `echo "pm2 $*" >> "$APP_DIR/calls"
[ -f "$APP_DIR/version.json" ] && echo "version.json present at pm2 $1" >> "$APP_DIR/calls"
exit 0`,
}

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'build-deploy-'))
  mkdirSync(join(dir, 'bin'))
  for (const [name, body] of Object.entries(STUBS)) {
    writeFileSync(join(dir, 'bin', name), `#!/usr/bin/env bash\n${body}\n`)
    chmodSync(join(dir, 'bin', name), 0o755)
  }
  for (const app of APPS) mkdirSync(join(dir, `client-${app}`))
})

afterEach(() => rmSync(dir, { recursive: true, force: true }))

function giveOldBuild(app: string) {
  const root = join(dir, `client-${app}`)
  mkdirSync(join(root, 'dist'))
  writeFileSync(join(root, 'dist', 'index.html'), 'done\n')
  writeFileSync(join(root, 'dist', 'marker'), 'old\n')
  writeFileSync(join(root, 'had-dist'), '')
}

function deploy(env: Record<string, string> = {}) {
  return spawnSync('bash', [SCRIPT], {
    env: { PATH: `${join(dir, 'bin')}:/usr/bin:/bin`, APP_DIR: dir, FAIL_APP: '', EMPTY_APP: '', ...env },
    encoding: 'utf-8',
  })
}

const read = (path: string) => (existsSync(join(dir, path)) ? readFileSync(join(dir, path), 'utf-8') : null)
const marker = (app: string) => read(`client-${app}/dist/marker`)?.trim()
const leftovers = () => APPS.flatMap((app) => readdirSync(join(dir, `client-${app}`)).filter((f) => f.startsWith('dist.')))

// Each run starts some thirty processes; leave room for a loaded machine.
describe('scripts/build-deploy.sh', { timeout: 30_000 }, () => {
  it('builds every client aside, then swaps them in', () => {
    APPS.forEach(giveOldBuild)

    const result = deploy()

    expect(result.status, result.stdout + result.stderr).toBe(0)
    expect(read('violations')).toBeNull()
    for (const app of APPS) expect(marker(app), app).toBe('new')
    expect(leftovers()).toEqual([])
  })

  it('writes version.json after the builds and keeps pm2 restart last', () => {
    const result = deploy()

    expect(result.status, result.stdout + result.stderr).toBe(0)
    expect(JSON.parse(read('version.json')!)).toMatchObject({ sha: 'abc1234', commitTime: '2026-01-01T00:00:00Z' })
    const calls = read('calls')!.trim().split('\n')
    expect(calls.slice(-2)).toEqual(['pm2 restart ecosystem.config.cjs --update-env', 'version.json present at pm2 restart'])
    const steps = [...result.stdout.matchAll(/RUNNING: (.+)/g)].map((m) => m[1])
    expect(steps.slice(-6)).toEqual(['build:server', 'swap client builds', 'caddy reload', 'pm2 save', 'version.json', 'pm2 restart'])
  })

  it('works when no dist folder exists yet', () => {
    const result = deploy()

    expect(result.status, result.stdout + result.stderr).toBe(0)
    for (const app of APPS) expect(marker(app), app).toBe('new')
  })

  it.each([
    ['the first client build fails', { FAIL_APP: 'time' }],
    ['the last client build fails', { FAIL_APP: 'xmas' }],
    ['the server build fails', { FAIL_APP: 'server' }],
    ['a build writes no index.html', { EMPTY_APP: 'games' }],
  ])('keeps the old clients and version.json when %s', (_name, env) => {
    APPS.forEach(giveOldBuild)
    writeFileSync(join(dir, 'version.json'), 'old version\n')

    const result = deploy(env)

    expect(result.status).not.toBe(0)
    expect(read('violations')).toBeNull()
    for (const app of APPS) expect(marker(app), app).toBe('old')
    expect(read('version.json')).toBe('old version\n')
    expect(read('calls')).not.toContain('pm2')
    expect(leftovers()).toEqual([])
  })
})
