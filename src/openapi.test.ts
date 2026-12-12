import { describe, it, expect } from 'vitest'
import { readFileSync } from 'fs'
import { join } from 'path'
import yaml from 'js-yaml'
import { setupTestDb } from './test-utils/db'
import { createApp } from './app'
import { SqliteUserRepository } from './repositories/sqlite/user.repository'
import { SqliteEntryRepository } from './repositories/sqlite/entry.repository'
import { SqliteSocialRepository } from './repositories/sqlite/social.repository'
import { SqliteMovieRepository } from './repositories/sqlite/movie.repository'
import { SqliteTvRepository } from './repositories/sqlite/tv.repository'
import { SqliteWatchEventRepository } from './repositories/sqlite/watch-event.repository'
import { CastSqliteRepository } from './repositories/sqlite/cast.repository'
import { SqliteTripRepository } from './repositories/sqlite/trip.repository'
import { SqliteTripDayRepository } from './repositories/sqlite/trip-day.repository'
import { SqlitePackingItemRepository } from './repositories/sqlite/packing-items.repository'
import { SqlitePackingStateRepository } from './repositories/sqlite/packingState.repository'
import { SqliteApiTokenRepository } from './repositories/sqlite/apiToken.repository'
import { SqliteSessionRepository } from './repositories/sqlite/session.repository'
import { SqlitePuttRepository } from './repositories/sqlite/putt.repository'
import { SqliteGameScoreRepository } from './repositories/sqlite/scores.repository'
import { SqliteGameRoomRepository } from './repositories/sqlite/gameRooms'
import { SqliteGameScenarioRepository } from './repositories/sqlite/gameScenarios'
import { SqliteGameUnitDefRepository } from './repositories/sqlite/gameUnitDefs'
import { SqliteGameContentRepository } from './repositories/sqlite/gameContent'
import { SqliteScoreGameRepository } from './repositories/sqlite/scoreGame.repository'
import { SqliteOrbitalConfigRepository } from './repositories/sqlite/orbitalConfigs'
import { SqliteOrbitalLevelRepository } from './repositories/sqlite/orbitalLevels'
import { SqliteXmasRepository } from './repositories/sqlite/xmas.repository'

// openapi.yaml is read by src/app.ts with js-yaml's load(); this test uses the
// same parser on the same file, so a YAML error here fails the check instead of
// silently turning GET /api/openapi.json into a 404.
describe('openapi.yaml', () => {
  const spec = yaml.load(readFileSync(join(process.cwd(), 'openapi.yaml'), 'utf-8')) as {
    openapi?: string
    paths?: Record<string, unknown>
  }

  it('parses to an OpenAPI document with paths', () => {
    expect(spec.openapi).toMatch(/^3\./)
    expect(Object.keys(spec.paths ?? {}).length).toBeGreaterThan(0)
  })

  it('GET /api/openapi.json answers 200 with the parsed spec', async () => {
    const { db } = setupTestDb()
    const userRepo = new SqliteUserRepository(db)
    const tripDayRepo = new SqliteTripDayRepository(db)
    const app = createApp(
      userRepo,
      new SqliteEntryRepository(db),
      new SqliteSocialRepository(db),
      new SqliteMovieRepository(db),
      new SqliteTvRepository(db),
      new SqliteWatchEventRepository(db),
      new CastSqliteRepository(db),
      new SqliteTripRepository(db, tripDayRepo),
      tripDayRepo,
      new SqlitePackingItemRepository(db),
      new SqlitePackingStateRepository(db),
      new SqliteApiTokenRepository(db),
      new SqliteSessionRepository(db),
      new SqlitePuttRepository(db),
      new SqliteGameScoreRepository(db),
      new SqliteGameRoomRepository(db),
      new SqliteGameScenarioRepository(db),
      new SqliteGameUnitDefRepository(db),
      new SqliteGameContentRepository(db),
      new SqliteScoreGameRepository(db),
      new SqliteOrbitalConfigRepository(db),
      new SqliteOrbitalLevelRepository(db),
      new SqliteXmasRepository(db)
    )
    const res = await app.request('/api/openapi.json')
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual(spec)
  })
})
