// Must be first: validates env vars and exits if any are missing
import './env'
import { serve } from '@hono/node-server'
import { getDb } from './db'
import { env } from './env'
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
import { BUNDLED_UNIT_DEFS, DUNGEON_TACTICS_SLUG } from './games/dungeon-tactics/unitDefs'
import { BUNDLED_MAP } from './games/dungeon-tactics/map'
import { createApp } from './app'

async function main() {
  // Initialize database and run migrations
  const db = getDb()

  const userRepo = new SqliteUserRepository(db)
  const entryRepo = new SqliteEntryRepository(db)
  const socialRepo = new SqliteSocialRepository(db)
  const movieRepo = new SqliteMovieRepository(db)
  const tvRepo = new SqliteTvRepository(db)
  const eventRepo = new SqliteWatchEventRepository(db)
  const castRepo = new CastSqliteRepository(db)
  const tripDayRepo = new SqliteTripDayRepository(db)
  const tripRepo = new SqliteTripRepository(db, tripDayRepo)
  const packingItemRepo = new SqlitePackingItemRepository(db)
  const packingStateRepo = new SqlitePackingStateRepository(db)
  const tokenRepo = new SqliteApiTokenRepository(db)
  const sessionRepo = new SqliteSessionRepository(db)
  const puttRepo = new SqlitePuttRepository(db)
  const scoreRepo = new SqliteGameScoreRepository(db)
  const gameRoomRepo = new SqliteGameRoomRepository(db)
  const scenarioRepo = new SqliteGameScenarioRepository(db)
  const unitDefRepo = new SqliteGameUnitDefRepository(db)
  const contentRepo = new SqliteGameContentRepository(db)
  const scoreGameRepo = new SqliteScoreGameRepository(db)
  const orbitalConfigRepo = new SqliteOrbitalConfigRepository(db)
  const orbitalLevelRepo = new SqliteOrbitalLevelRepository(db)
  const xmasRepo = new SqliteXmasRepository(db)

  // Seed the dungeon-tactics `default` scenario from the bundled defaults on an
  // empty store; never overwrites an existing scenario.
  unitDefRepo.seedDefaultIfEmpty(DUNGEON_TACTICS_SLUG, BUNDLED_UNIT_DEFS)

  // Seed the bundled Region/Map/Encounter on an empty content store; never
  // overwrites existing content.
  contentRepo.seedDefaultIfEmpty(BUNDLED_MAP)

  const app = createApp(userRepo, entryRepo, socialRepo, movieRepo, tvRepo, eventRepo, castRepo, tripRepo, tripDayRepo, packingItemRepo, packingStateRepo, tokenRepo, sessionRepo, puttRepo, scoreRepo, gameRoomRepo, scenarioRepo, unitDefRepo, contentRepo, scoreGameRepo, orbitalConfigRepo, orbitalLevelRepo, xmasRepo)

  serve({ fetch: app.fetch, port: env.PORT })
  console.log(`[startup] Server listening on http://localhost:${env.PORT}`)
}

main().catch((err) => {
  console.error('[startup] Fatal error:', err)
  process.exit(1)
})
