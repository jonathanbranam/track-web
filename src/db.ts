import Database from 'better-sqlite3'
import { env } from './env'
import { normalizedEmailSql } from './utils/email'

let _db: Database.Database | null = null

export function getDb(): Database.Database {
  if (!_db) {
    _db = new Database(env.SQLITE_PATH)
    _db.pragma('journal_mode = WAL')
    _db.pragma('foreign_keys = ON')
    migrate(_db)
  }
  return _db
}

export function setDb(db: Database.Database | null): void {
  _db = db
}

// Ordered parent-before-child for import; update when adding tables to migrate()
export const TABLE_NAMES = [
  'users',
  'tags',
  'movie_series',
  'groups',
  'movies',
  'tv_series',
  'time_entries',
  'user_invite_codes',
  'user_connections',
  'user_connection_requests',
  'group_members',
  'movie_tags',
  'movie_series_entries',
  'user_movies',
  'tv_series_tags',
  'user_tv_series',
  'watch_events',
  'watch_event_invites',
  'watch_event_candidates',
  'watch_event_votes',
  'watch_event_selection',
  'people',
  'movie_cast',
  'tv_cast',
  'trips',
  'trip_members',
  'trip_days',
  'packing_items',
  'packing_state',
  'putt_rounds',
  'putt_scores',
  'api_tokens',
  'sessions',
  'game_scores',
  'game_rooms',
  'game_room_players',
  'invites',
  'game_dt_variants',
  'game_dt_unit_defs',
  'game_dt_regions',
  'game_dt_maps',
  'game_dt_encounters',
  'score_games',
  'score_players',
  'score_round_scores',
  'score_game_names',
  'game_od_configs',
  'game_od_levels',
  'xmas_tags',
  'xmas_gifts',
  'xmas_scans',
  'xmas_armed',
  'xmas_settings',
  'xmas_words',
  'xmas_custom_words',
  'xmas_word_guesses',
  'xmas_word_grants',
  'xmas_word_seen',
  'xmas_visits',
  'xmas_clues',
  'xmas_clue_texts',
  'xmas_clue_finds',
  'xmas_clue_attempts',
  'xmas_clue_seen',
  'xmas_gift_failsafes',
  'xmas_game_settings',
  'xmas_conn_puzzles',
  'xmas_conn_guesses',
  'xmas_conn_grants',
  'xmas_conn_seen',
  'xmas_calendar',
  'xmas_dev_today',
  'xmas_taunts',
  'xmas_easier_mode',
  'xmas_type_code',
  'xmas_snowflakes',
  'xmas_snowflake_finds',
  'xmas_snowflake_hints',
  'xmas_snowflake_pattern_hints',
  'xmas_snowflake_seen',
  'xmas_hints',
  'xmas_hints_opened',
  'xmas_terminal',
  'xmas_finale_games',
  'xmas_finale_runs',
  'xmas_finale',
  'xmas_finale_actions',
  'xmas_clue_tags',
  'xmas_tag_puzzles',
  'xmas_puzzle_tags',
  'xmas_tag_opens',
  'xmas_tag_seen',
  'xmas_tag_order_tries',
  'xmas_mysteries',
  'xmas_mystery_clues',
  'xmas_mystery_solves',
] as const

type Migration = {
  id: string
  // Returning false means the migration could not be applied and changed nothing:
  // it is not recorded, and runs again on the next startup.
  up: (db: Database.Database) => void | false
}

export const MIGRATIONS: Migration[] = [
  {
    id: '0001_initial_schema',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          email         TEXT    NOT NULL UNIQUE,
          password_hash TEXT    NOT NULL,
          created_at    TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS time_entries (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id     INTEGER NOT NULL REFERENCES users(id),
          description TEXT    NOT NULL,
          tags        TEXT    NOT NULL DEFAULT '',
          started_at  TEXT    NOT NULL,
          ended_at    TEXT,
          created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_time_entries_user_started
          ON time_entries(user_id, started_at);

        CREATE INDEX IF NOT EXISTS idx_time_entries_running
          ON time_entries(user_id, ended_at)
          WHERE ended_at IS NULL;

        CREATE TABLE IF NOT EXISTS groups (
          id                 INTEGER PRIMARY KEY AUTOINCREMENT,
          name               TEXT    NOT NULL,
          created_by_user_id INTEGER NOT NULL REFERENCES users(id),
          created_at         TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS group_members (
          group_id  INTEGER NOT NULL REFERENCES groups(id),
          user_id   INTEGER NOT NULL REFERENCES users(id),
          joined_at TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (group_id, user_id)
        );
      `)
    },
  },
  {
    id: '0002_time_entries_app_id',
    up: (db) => {
      const timeCols = db.prepare('PRAGMA table_info(time_entries)').all() as { name: string }[]
      if (!timeCols.some(c => c.name === 'app_id')) {
        db.exec(`ALTER TABLE time_entries ADD COLUMN app_id TEXT NOT NULL DEFAULT 'time'`)
      }
      db.exec(`UPDATE time_entries SET app_id = 'time' WHERE app_id = 'tracker'`)
    },
  },
  {
    id: '0003_users_display_name',
    up: (db) => {
      const userCols = db.prepare('PRAGMA table_info(users)').all() as { name: string }[]
      if (!userCols.some(c => c.name === 'display_name')) {
        db.exec(`ALTER TABLE users ADD COLUMN display_name TEXT`)
      }
    },
  },
  {
    id: '0004_groups_description',
    up: (db) => {
      const groupCols = db.prepare('PRAGMA table_info(groups)').all() as { name: string }[]
      if (!groupCols.some(c => c.name === 'description')) {
        db.exec(`ALTER TABLE groups ADD COLUMN description TEXT`)
      }
    },
  },
  {
    id: '0005_user_invite_codes_connections',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS user_invite_codes (
          id                 INTEGER PRIMARY KEY AUTOINCREMENT,
          code               TEXT    NOT NULL UNIQUE,
          created_by_user_id INTEGER NOT NULL REFERENCES users(id),
          created_at         TEXT    NOT NULL DEFAULT (datetime('now')),
          expires_at         TEXT    NOT NULL,
          used_by_user_id    INTEGER REFERENCES users(id),
          used_at            TEXT
        );

        CREATE TABLE IF NOT EXISTS user_connections (
          user_id_a    INTEGER NOT NULL REFERENCES users(id),
          user_id_b    INTEGER NOT NULL REFERENCES users(id),
          connected_at TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (user_id_a, user_id_b),
          CHECK (user_id_a < user_id_b)
        );

        CREATE TABLE IF NOT EXISTS user_connection_requests (
          id           INTEGER PRIMARY KEY AUTOINCREMENT,
          from_user_id INTEGER NOT NULL REFERENCES users(id),
          to_user_id   INTEGER NOT NULL REFERENCES users(id),
          created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
          expires_at   TEXT    NOT NULL,
          responded_at TEXT,
          status       TEXT    NOT NULL DEFAULT 'pending'
                       CHECK(status IN ('pending','accepted','declined')),
          CHECK(from_user_id != to_user_id)
        );

        CREATE INDEX IF NOT EXISTS idx_connections_a ON user_connections(user_id_a);
        CREATE INDEX IF NOT EXISTS idx_connections_b ON user_connections(user_id_b);
        CREATE INDEX IF NOT EXISTS idx_invite_codes_code ON user_invite_codes(code);
        CREATE INDEX IF NOT EXISTS idx_conn_requests_to ON user_connection_requests(to_user_id, status);
      `)
    },
  },
  {
    id: '0006_tags',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS tags (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          name     TEXT NOT NULL UNIQUE,
          category TEXT NOT NULL CHECK(category IN ('genre','cuisine'))
        );
      `)
      db.exec(`
        INSERT OR IGNORE INTO tags (name, category) VALUES
          ('Action', 'genre'),
          ('Adventure', 'genre'),
          ('Animation', 'genre'),
          ('Anime', 'genre'),
          ('Biography', 'genre'),
          ('Comedy', 'genre'),
          ('Crime', 'genre'),
          ('Documentary', 'genre'),
          ('Drama', 'genre'),
          ('Fantasy', 'genre'),
          ('Historical', 'genre'),
          ('Horror', 'genre'),
          ('Musical', 'genre'),
          ('Mystery', 'genre'),
          ('Romance', 'genre'),
          ('Sci-Fi', 'genre'),
          ('Sport', 'genre'),
          ('Superhero', 'genre'),
          ('Thriller', 'genre'),
          ('Western', 'genre')
      `)
    },
  },
  {
    id: '0007_movies',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS movies (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          title            TEXT    NOT NULL,
          runtime_minutes  INTEGER,
          description      TEXT,
          streaming        TEXT,
          added_by_user_id INTEGER NOT NULL REFERENCES users(id),
          created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_movies_title ON movies(title);

        CREATE TABLE IF NOT EXISTS movie_tags (
          movie_id INTEGER NOT NULL REFERENCES movies(id),
          tag_id   INTEGER NOT NULL REFERENCES tags(id),
          PRIMARY KEY (movie_id, tag_id)
        );

        CREATE TABLE IF NOT EXISTS movie_series (
          id   INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS movie_series_entries (
          series_id INTEGER NOT NULL REFERENCES movie_series(id),
          movie_id  INTEGER NOT NULL REFERENCES movies(id),
          position  INTEGER NOT NULL,
          PRIMARY KEY (series_id, movie_id)
        );

        CREATE TABLE IF NOT EXISTS user_movies (
          user_id  INTEGER NOT NULL REFERENCES users(id),
          movie_id INTEGER NOT NULL REFERENCES movies(id),
          state    TEXT    NOT NULL CHECK(state IN ('unseen','watched','would_watch_again')),
          rating   INTEGER CHECK(rating BETWEEN -2 AND 2),
          added_at TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (user_id, movie_id)
        );
      `)
    },
  },
  {
    id: '0008_tv_series',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS tv_series (
          id                      INTEGER PRIMARY KEY AUTOINCREMENT,
          title                   TEXT    NOT NULL,
          streaming               TEXT,
          episode_runtime_minutes INTEGER,
          added_by_user_id        INTEGER NOT NULL REFERENCES users(id),
          created_at              TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_tv_series_title ON tv_series(title);

        CREATE TABLE IF NOT EXISTS tv_series_tags (
          series_id INTEGER NOT NULL REFERENCES tv_series(id),
          tag_id    INTEGER NOT NULL REFERENCES tags(id),
          PRIMARY KEY (series_id, tag_id)
        );

        CREATE TABLE IF NOT EXISTS user_tv_series (
          user_id         INTEGER NOT NULL REFERENCES users(id),
          series_id       INTEGER NOT NULL REFERENCES tv_series(id),
          state           TEXT    NOT NULL CHECK(state IN ('unseen','watching','watched','would_watch_again')),
          rating          INTEGER CHECK(rating BETWEEN -2 AND 2),
          current_season  INTEGER,
          current_episode INTEGER,
          added_at        TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (user_id, series_id)
        );
      `)
    },
  },
  {
    id: '0009_tv_series_description',
    up: (db) => {
      const tvCols = db.prepare('PRAGMA table_info(tv_series)').all() as { name: string }[]
      if (!tvCols.some(c => c.name === 'description')) {
        db.exec(`ALTER TABLE tv_series ADD COLUMN description TEXT`)
      }
    },
  },
  {
    id: '0010_tv_series_season_count',
    up: (db) => {
      const tvCols = db.prepare('PRAGMA table_info(tv_series)').all() as { name: string }[]
      if (!tvCols.some(c => c.name === 'season_count')) {
        db.exec(`ALTER TABLE tv_series ADD COLUMN season_count INTEGER`)
      }
    },
  },
  {
    id: '0011_watch_events_drop_type',
    up: (db) => {
      const watchCols = db.prepare('PRAGMA table_info(watch_events)').all() as { name: string }[]
      if (watchCols.some(c => c.name === 'type')) {
        db.exec(`
          BEGIN;
          CREATE TABLE watch_events_new (
            id                 INTEGER PRIMARY KEY AUTOINCREMENT,
            title              TEXT    NOT NULL,
            scheduled_date     TEXT    NOT NULL,
            created_by_user_id INTEGER NOT NULL REFERENCES users(id),
            created_at         TEXT    NOT NULL DEFAULT (datetime('now')),
            completed_at       TEXT
          );
          INSERT INTO watch_events_new (id, title, scheduled_date, created_by_user_id, created_at, completed_at)
            SELECT id, title, scheduled_date, created_by_user_id, created_at, completed_at FROM watch_events;
          DROP TABLE watch_events;
          ALTER TABLE watch_events_new RENAME TO watch_events;
          COMMIT;
        `)
      }
    },
  },
  {
    id: '0013_movies_release_year',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(movies)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'release_year')) {
        db.exec(`ALTER TABLE movies ADD COLUMN release_year INTEGER`)
      }
    },
  },
  {
    id: '0014_tv_series_release_year',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(tv_series)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'release_year')) {
        db.exec(`ALTER TABLE tv_series ADD COLUMN release_year INTEGER`)
      }
    },
  },
  {
    id: '0015_movies_tmdb_id',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(movies)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'tmdb_id')) {
        db.exec(`ALTER TABLE movies ADD COLUMN tmdb_id INTEGER`)
      }
    },
  },
  {
    id: '0016_tv_series_tmdb_id',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(tv_series)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'tmdb_id')) {
        db.exec(`ALTER TABLE tv_series ADD COLUMN tmdb_id INTEGER`)
      }
    },
  },
  {
    id: '0017_people',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS people (
          id             INTEGER PRIMARY KEY AUTOINCREMENT,
          name           TEXT    NOT NULL,
          tmdb_person_id INTEGER NOT NULL UNIQUE
        );
      `)
    },
  },
  {
    id: '0018_title_cast',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS movie_cast (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          person_id     INTEGER NOT NULL REFERENCES people(id),
          title_id      INTEGER NOT NULL REFERENCES movies(id),
          role          TEXT    NOT NULL CHECK(role IN ('cast','director')),
          billing_order INTEGER NOT NULL,
          UNIQUE (title_id, person_id)
        );

        CREATE TABLE IF NOT EXISTS tv_cast (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          person_id     INTEGER NOT NULL REFERENCES people(id),
          title_id      INTEGER NOT NULL REFERENCES tv_series(id),
          role          TEXT    NOT NULL CHECK(role IN ('cast','director')),
          billing_order INTEGER NOT NULL,
          UNIQUE (title_id, person_id)
        );
      `)
    },
  },
  {
    id: '0019_trips',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS trips (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id          INTEGER NOT NULL REFERENCES users(id),
          name             TEXT    NOT NULL,
          destination      TEXT,
          departure_notes  TEXT,
          return_notes     TEXT,
          nights           INTEGER,
          full_days        INTEGER,
          is_current       INTEGER NOT NULL DEFAULT 0,
          created_at       TEXT    NOT NULL DEFAULT (datetime('now'))
        )
      `)
    },
  },
  {
    id: '0012_watch_events',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS watch_events (
          id                 INTEGER PRIMARY KEY AUTOINCREMENT,
          title              TEXT    NOT NULL,
          scheduled_date     TEXT    NOT NULL,
          created_by_user_id INTEGER NOT NULL REFERENCES users(id),
          created_at         TEXT    NOT NULL DEFAULT (datetime('now')),
          completed_at       TEXT
        );

        CREATE TABLE IF NOT EXISTS watch_event_invites (
          event_id   INTEGER NOT NULL REFERENCES watch_events(id),
          user_id    INTEGER NOT NULL REFERENCES users(id),
          attendance TEXT    CHECK(attendance IN ('yes','no','maybe')),
          PRIMARY KEY (event_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS watch_event_candidates (
          id                   INTEGER PRIMARY KEY AUTOINCREMENT,
          event_id             INTEGER NOT NULL REFERENCES watch_events(id),
          item_type            TEXT    NOT NULL CHECK(item_type IN ('movie','tv')),
          movie_id             INTEGER REFERENCES movies(id),
          series_id            INTEGER REFERENCES tv_series(id),
          suggested_by_user_id INTEGER NOT NULL REFERENCES users(id),
          suggested_at         TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_event_candidates_movie ON watch_event_candidates(event_id, movie_id)
          WHERE movie_id IS NOT NULL;
        CREATE UNIQUE INDEX IF NOT EXISTS idx_event_candidates_tv ON watch_event_candidates(event_id, series_id)
          WHERE series_id IS NOT NULL;

        CREATE TABLE IF NOT EXISTS watch_event_votes (
          event_id     INTEGER NOT NULL REFERENCES watch_events(id),
          candidate_id INTEGER NOT NULL REFERENCES watch_event_candidates(id),
          user_id      INTEGER NOT NULL REFERENCES users(id),
          vote         INTEGER NOT NULL CHECK(vote BETWEEN -2 AND 2),
          PRIMARY KEY (event_id, candidate_id, user_id)
        );

        CREATE TABLE IF NOT EXISTS watch_event_selection (
          event_id     INTEGER PRIMARY KEY REFERENCES watch_events(id),
          candidate_id INTEGER NOT NULL REFERENCES watch_event_candidates(id),
          episode_mode TEXT    CHECK(episode_mode IN ('latest','specific')),
          season_from  INTEGER,
          episode_from INTEGER,
          season_to    INTEGER,
          episode_to   INTEGER
        );
      `)
    },
  },
  {
    id: '0020_trip_dates_and_info',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(trips)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'start_date')) {
        db.exec(`ALTER TABLE trips ADD COLUMN start_date TEXT`)
      }
      if (!cols.some(c => c.name === 'end_date')) {
        db.exec(`ALTER TABLE trips ADD COLUMN end_date TEXT`)
      }
      if (!cols.some(c => c.name === 'info_markdown')) {
        db.exec(`ALTER TABLE trips ADD COLUMN info_markdown TEXT`)
      }
    },
  },
  {
    id: '0021_trip_members',
    up: (db) => {
      db.transaction(() => {
        db.exec(`
          CREATE TABLE IF NOT EXISTS trip_members (
            id        INTEGER PRIMARY KEY AUTOINCREMENT,
            trip_id   INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
            user_id   INTEGER NOT NULL REFERENCES users(id),
            role      TEXT    NOT NULL DEFAULT 'owner' CHECK(role IN ('owner', 'member')),
            joined_at TEXT    NOT NULL DEFAULT (datetime('now')),
            UNIQUE (trip_id, user_id)
          )
        `)
        db.exec(`
          INSERT OR IGNORE INTO trip_members (trip_id, user_id, role, joined_at)
          SELECT id, user_id, 'owner', created_at FROM trips
        `)
      })()
    },
  },
  {
    id: '0022_trip_days',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS trip_days (
          id      INTEGER PRIMARY KEY AUTOINCREMENT,
          trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
          date    TEXT    NOT NULL,
          title   TEXT    NOT NULL DEFAULT '',
          body    TEXT    NOT NULL DEFAULT '',
          weather TEXT,
          UNIQUE (trip_id, date)
        )
      `)
    },
  },
  {
    id: '0023_packing_items',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS packing_items (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          trip_id  INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
          section  TEXT    NOT NULL DEFAULT '',
          text     TEXT    NOT NULL,
          position INTEGER NOT NULL DEFAULT 0
        )
      `)
    },
  },
  {
    id: '0024_packing_state',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS packing_state (
          id               INTEGER PRIMARY KEY AUTOINCREMENT,
          packing_item_id  INTEGER NOT NULL REFERENCES packing_items(id) ON DELETE CASCADE,
          user_id          INTEGER NOT NULL,
          checked          INTEGER NOT NULL DEFAULT 0,
          UNIQUE (packing_item_id, user_id)
        )
      `)
    },
  },
  {
    id: '0025_packing_items_user_id',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(packing_items)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'user_id')) {
        db.exec(`ALTER TABLE packing_items ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE`)
      }
    },
  },
  {
    id: '0026_putt_tracker',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS putt_rounds (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          trip_id    INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
          name       TEXT    NOT NULL DEFAULT '',
          created_by INTEGER NOT NULL REFERENCES users(id),
          created_at TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS putt_scores (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          round_id INTEGER NOT NULL REFERENCES putt_rounds(id) ON DELETE CASCADE,
          user_id  INTEGER NOT NULL REFERENCES users(id),
          hole     INTEGER NOT NULL CHECK(hole >= 1 AND hole <= 18),
          strokes  INTEGER NOT NULL CHECK(strokes >= 1),
          UNIQUE (round_id, user_id, hole)
        );
      `)
    },
  },
  {
    id: '0019_api_tokens',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS api_tokens (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL REFERENCES users(id),
          token_hash TEXT    NOT NULL UNIQUE,
          label      TEXT    NOT NULL,
          expires_at TEXT    NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_api_tokens_hash ON api_tokens(token_hash);
      `)
    },
  },
  {
    id: '0028_session_nonce',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(users)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'session_nonce')) {
        // ALTER TABLE cannot use non-constant defaults; add nullable, then fill existing rows.
        db.exec(`ALTER TABLE users ADD COLUMN session_nonce TEXT`)
        db.exec(`UPDATE users SET session_nonce = lower(hex(randomblob(16))) WHERE session_nonce IS NULL`)
      }
    },
  },
  {
    id: '0029_game_rooms',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_rooms (
          id                    INTEGER PRIMARY KEY AUTOINCREMENT,
          room_code             TEXT    NOT NULL UNIQUE,
          game_slug             TEXT    NOT NULL,
          name                  TEXT    NOT NULL DEFAULT '',
          host_user_id          INTEGER NOT NULL REFERENCES users(id),
          status                TEXT    NOT NULL DEFAULT 'waiting'
                                CHECK(status IN ('waiting','active','finished','canceled')),
          desired_players       INTEGER NOT NULL,
          current_turn_user_id  INTEGER REFERENCES users(id),
          custom_details        TEXT,
          started_at            TEXT,
          created_at            TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_game_rooms_slug_status
          ON game_rooms(game_slug, status);
      `)
    },
  },
  {
    id: '0030_game_room_players',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_room_players (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          room_id    INTEGER NOT NULL REFERENCES game_rooms(id),
          user_id    INTEGER NOT NULL REFERENCES users(id),
          join_order INTEGER NOT NULL,
          joined_at  TEXT    NOT NULL DEFAULT (datetime('now')),
          UNIQUE(room_id, user_id)
        );
      `)
    },
  },
  {
    id: '0031_invites',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS invites (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          token      TEXT    NOT NULL UNIQUE,
          email      TEXT    NOT NULL,
          expires_at TEXT    NOT NULL,
          used_at    TEXT,
          created_by INTEGER NOT NULL REFERENCES users(id),
          created_at TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_invites_token ON invites(token);
        CREATE INDEX IF NOT EXISTS idx_invites_email ON invites(email);
      `)
    },
  },
  {
    id: '0027_game_scores',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_scores (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id     INTEGER NOT NULL REFERENCES users(id),
          game_slug   TEXT    NOT NULL,
          mode        TEXT    NOT NULL,
          level       TEXT    NOT NULL,
          score       INTEGER NOT NULL,
          achieved_at TEXT    NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_game_scores_leaderboard
          ON game_scores(game_slug, mode, level, score DESC);
      `)
    },
  },
  {
    id: '0032_game_scenarios',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_scenarios (
          game_slug   TEXT    NOT NULL,
          scenario_id TEXT    NOT NULL,
          name        TEXT    NOT NULL,
          is_default  INTEGER NOT NULL DEFAULT 0,
          created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
          updated_at  TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (game_slug, scenario_id)
        );

        CREATE INDEX IF NOT EXISTS idx_game_scenarios_default
          ON game_scenarios(game_slug, is_default);
      `)
    },
  },
  {
    id: '0033_game_unit_defs',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_unit_defs (
          game_slug   TEXT NOT NULL,
          scenario_id TEXT NOT NULL,
          archetype   TEXT NOT NULL,
          def_json    TEXT NOT NULL,
          updated_at  TEXT NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (game_slug, scenario_id, archetype)
        );
      `)
    },
  },
  {
    // Rename the DT unit-def tables to the `game_dt_` prefix and drop the
    // redundant `game_slug` column. Because `game_slug` is part of both tables'
    // primary keys, SQLite cannot ALTER TABLE … DROP COLUMN it — so we rebuild:
    // create the new tables, copy rows (discarding the constant game_slug and
    // mapping scenario_id → variant_id), recreate the default index, then drop
    // the old tables. All in one transaction, guarded by this migration's id.
    id: '0034_dt_variant_tables_rename',
    up: (db) => {
      db.transaction(() => {
        db.exec(`
          CREATE TABLE game_dt_variants (
            variant_id TEXT    NOT NULL PRIMARY KEY,
            name       TEXT    NOT NULL,
            is_default INTEGER NOT NULL DEFAULT 0,
            created_at TEXT    NOT NULL DEFAULT (datetime('now')),
            updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
          );

          INSERT INTO game_dt_variants (variant_id, name, is_default, created_at, updated_at)
            SELECT scenario_id, name, is_default, created_at, updated_at FROM game_scenarios;

          CREATE TABLE game_dt_unit_defs (
            variant_id TEXT NOT NULL,
            archetype  TEXT NOT NULL,
            def_json   TEXT NOT NULL,
            updated_at TEXT NOT NULL DEFAULT (datetime('now')),
            PRIMARY KEY (variant_id, archetype)
          );

          INSERT INTO game_dt_unit_defs (variant_id, archetype, def_json, updated_at)
            SELECT scenario_id, archetype, def_json, updated_at FROM game_unit_defs;

          CREATE INDEX idx_game_dt_variants_default ON game_dt_variants(is_default);

          DROP TABLE game_unit_defs;
          DROP TABLE game_scenarios;
        `)
      })()
    },
  },
  {
    // Dungeon Tactics serialized board content: Region → Map → Encounter.
    // Identity/ordering live as real columns for listing/joins; the shaped
    // payload (terrain grid, objects, zones, wave manifest) is a single
    // Zod-validated `def_json` blob, mirroring game_dt_unit_defs. No game_slug —
    // every DT table is single-game.
    id: '0035_dt_content_tables',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_dt_regions (
          region_id  TEXT    NOT NULL PRIMARY KEY,
          name       TEXT    NOT NULL,
          theme      TEXT    NOT NULL DEFAULT '',
          sort_order INTEGER NOT NULL DEFAULT 0,
          def_json   TEXT    NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS game_dt_maps (
          region_id  TEXT    NOT NULL,
          map_id     TEXT    NOT NULL,
          name       TEXT    NOT NULL,
          sort_order INTEGER NOT NULL DEFAULT 0,
          def_json   TEXT    NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (datetime('now')),
          updated_at TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (region_id, map_id)
        );

        CREATE TABLE IF NOT EXISTS game_dt_encounters (
          map_id       TEXT    NOT NULL,
          encounter_id TEXT    NOT NULL,
          name         TEXT    NOT NULL,
          sort_order   INTEGER NOT NULL DEFAULT 0,
          def_json     TEXT    NOT NULL,
          created_at   TEXT    NOT NULL DEFAULT (datetime('now')),
          updated_at   TEXT    NOT NULL DEFAULT (datetime('now')),
          PRIMARY KEY (map_id, encounter_id)
        );

        CREATE INDEX IF NOT EXISTS idx_game_dt_maps_region
          ON game_dt_maps(region_id, sort_order);
        CREATE INDEX IF NOT EXISTS idx_game_dt_encounters_map
          ON game_dt_encounters(map_id, sort_order);
      `)
    },
  },
  {
    id: '0036_trip_research_markdown',
    up: (db) => {
      const cols = db.prepare('PRAGMA table_info(trips)').all() as { name: string }[]
      if (!cols.some(c => c.name === 'research_markdown')) {
        db.exec(`ALTER TABLE trips ADD COLUMN research_markdown TEXT`)
      }
    },
  },
  {
    // Server-side session allowlist, mirroring api_tokens (0019). The cookie
    // carries an opaque token; we store only its sha256 hash. Replaces the
    // per-user users.session_nonce model (the column is left in place for one
    // release; a later migration drops it).
    id: '0037_sessions',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS sessions (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL REFERENCES users(id),
          token_hash TEXT    NOT NULL UNIQUE,
          created_at TEXT    NOT NULL DEFAULT (datetime('now')),
          expires_at TEXT    NOT NULL,
          user_agent TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_sessions_hash ON sessions(token_hash);
      `)
    },
  },
  {
    // Score tracker (Play app): general per-round scorekeeping for tabletop and
    // card games. A game is owned by its creating user (the scorekeeper); other
    // users referenced as players get no access. Scores may be any integer,
    // including negative and zero. `score_game_names` is a shared remembered
    // list feeding the setup picker, seeded with a handful of common games.
    id: '0038_score_tracker',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS score_games (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id       INTEGER NOT NULL REFERENCES users(id),
          name          TEXT    NOT NULL,
          target_rounds INTEGER,
          status        TEXT    NOT NULL DEFAULT 'active',
          created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
          completed_at  TEXT
        );

        CREATE INDEX IF NOT EXISTS idx_score_games_user ON score_games(user_id);

        CREATE TABLE IF NOT EXISTS score_players (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          game_id  INTEGER NOT NULL REFERENCES score_games(id) ON DELETE CASCADE,
          user_id  INTEGER REFERENCES users(id),
          name     TEXT    NOT NULL,
          position INTEGER NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_score_players_game ON score_players(game_id);

        CREATE TABLE IF NOT EXISTS score_round_scores (
          game_id      INTEGER NOT NULL REFERENCES score_games(id) ON DELETE CASCADE,
          player_id    INTEGER NOT NULL REFERENCES score_players(id) ON DELETE CASCADE,
          round_number INTEGER NOT NULL,
          value        INTEGER NOT NULL,
          PRIMARY KEY (game_id, player_id, round_number)
        );

        CREATE TABLE IF NOT EXISTS score_game_names (
          id       INTEGER PRIMARY KEY AUTOINCREMENT,
          name     TEXT NOT NULL,
          name_key TEXT NOT NULL UNIQUE
        );
      `)

      const seedName = db.prepare(
        'INSERT OR IGNORE INTO score_game_names (name, name_key) VALUES (?, ?)'
      )
      for (const name of ['Sushi Go', 'Tides of Time', 'Pit', 'Farkle', 'Uno']) {
        seedName.run(name, name.trim().toLowerCase())
      }
    },
  },
  {
    // Orbital Dodger tuning configs: named tuning snapshots shared by every
    // player. The row flagged is_default is what a player with no selection
    // gets; it can be saved over but never deleted or renamed. `tuning_json` is
    // layered over the client's shipped DEFAULT_TUNING, so the seeded '{}'
    // means "the shipped defaults" and keys added later need no migration.
    id: '0039_orbital_dodger_configs',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_od_configs (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          name        TEXT    NOT NULL,
          tuning_json TEXT    NOT NULL,
          is_default  INTEGER NOT NULL DEFAULT 0,
          updated_by  INTEGER,
          created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_game_od_configs_name
          ON game_od_configs(name COLLATE NOCASE);

        CREATE UNIQUE INDEX IF NOT EXISTS idx_game_od_configs_default
          ON game_od_configs(is_default) WHERE is_default = 1;

        INSERT INTO game_od_configs (name, tuning_json, is_default) VALUES ('Default', '{}', 1);
      `)
    },
  },
  {
    // Orbital Dodger saved levels: named geometry (start, planets, stars)
    // shared by every player. `layout_json` is a versioned document the route
    // validates before it is stored. No default row: the list may be empty.
    id: '0040_orbital_dodger_levels',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS game_od_levels (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          name        TEXT    NOT NULL,
          layout_json TEXT    NOT NULL,
          updated_by  INTEGER,
          created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          updated_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE UNIQUE INDEX IF NOT EXISTS idx_game_od_levels_name
          ON game_od_levels(name COLLATE NOCASE);
      `)
    },
  },
  {
    // Christmas gift puzzle: `xmas_tags` are the public IDs written to NFC
    // tags, `xmas_gifts` binds a tag to a hand-written box ID, `xmas_scans`
    // records every player scan. IDs are stored lowercase.
    id: '0041_xmas_gifts',
    up: (db) => {
      db.exec(`
        CREATE TABLE IF NOT EXISTS xmas_tags (
          public_id  TEXT NOT NULL PRIMARY KEY,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE TABLE IF NOT EXISTS xmas_gifts (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          public_id  TEXT    NOT NULL UNIQUE REFERENCES xmas_tags(public_id),
          box_id     TEXT    NOT NULL UNIQUE,
          recipient  TEXT,
          note       TEXT,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE TABLE IF NOT EXISTS xmas_scans (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          gift_id    INTEGER NOT NULL REFERENCES xmas_gifts(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          scanned_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );

        CREATE INDEX IF NOT EXISTS idx_xmas_scans_user ON xmas_scans(user_id);
        CREATE INDEX IF NOT EXISTS idx_xmas_scans_gift ON xmas_scans(gift_id);
      `)
    },
  },
  {
    // The wrapping paper of each gift; the pick list is the values in use.
    id: '0042_xmas_gift_paper',
    up: (db) => {
      db.exec('ALTER TABLE xmas_gifts ADD COLUMN paper TEXT')
    },
  },
  {
    // A retired tag ("Not using") keeps its row, so its ID is never issued again.
    id: '0043_xmas_tag_retired',
    up: (db) => {
      db.exec('ALTER TABLE xmas_tags ADD COLUMN retired_at TEXT')
    },
  },
  {
    // Gifts exist before tags: public_id becomes nullable, and a gift gets a
    // status, free-text notes and its own retired_at. SQLite can't drop NOT NULL,
    // so the table is rebuilt. Foreign keys must be off meanwhile, or dropping
    // the old table would cascade into xmas_scans.
    id: '0044_xmas_gift_untagged',
    up: (db) => {
      const foreignKeys = db.pragma('foreign_keys', { simple: true })
      db.pragma('foreign_keys = OFF')
      try {
        db.transaction(() => {
          db.exec(`
            CREATE TABLE xmas_gifts_new (
              id         INTEGER PRIMARY KEY AUTOINCREMENT,
              public_id  TEXT    UNIQUE REFERENCES xmas_tags(public_id),
              box_id     TEXT    NOT NULL UNIQUE,
              recipient  TEXT,
              note       TEXT,
              paper      TEXT,
              status     TEXT    NOT NULL DEFAULT 'not_purchased',
              notes      TEXT,
              retired_at TEXT,
              created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
              updated_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
            );

            -- Existing gifts were made while wrapping, so they are 'wrapped'.
            INSERT INTO xmas_gifts_new
              (id, public_id, box_id, recipient, note, paper, status, retired_at, created_at, updated_at)
            SELECT g.id, g.public_id, g.box_id, g.recipient, g.note, g.paper, 'wrapped', t.retired_at,
                   g.created_at, g.updated_at
              FROM xmas_gifts g LEFT JOIN xmas_tags t ON t.public_id = g.public_id;

            DROP TABLE xmas_gifts;
            ALTER TABLE xmas_gifts_new RENAME TO xmas_gifts;
          `)
        })()
      } finally {
        db.pragma(`foreign_keys = ${foreignKeys}`)
      }
    },
  },
  {
    // Which tags have their URL written onto them. A tag on a gift has been.
    id: '0045_xmas_tag_written',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_tags ADD COLUMN written_at TEXT;
        UPDATE xmas_tags SET written_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
         WHERE public_id IN (SELECT public_id FROM xmas_gifts WHERE public_id IS NOT NULL);
      `)
    },
  },
  {
    // At most one row: "the admin is about to scan a tag for this gift".
    id: '0046_xmas_armed',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_armed (
          id       INTEGER PRIMARY KEY CHECK (id = 1),
          gift_id  INTEGER NOT NULL REFERENCES xmas_gifts(id) ON DELETE CASCADE,
          old_tag  TEXT    NOT NULL,
          armed_at TEXT    NOT NULL
        )
      `)
    },
  },
  {
    // At most one row: the admin's settings for the broken-system page, as JSON.
    id: '0047_xmas_settings',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_settings (
          id   INTEGER PRIMARY KEY CHECK (id = 1),
          data TEXT NOT NULL
        )
      `)
    },
  },
  {
    // Daily Word Guess: one word per Eastern date, the family's guesses, the
    // admin's unlocks, what each player has seen, and page-view tracking.
    id: '0048_xmas_words',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_words (
          id        INTEGER PRIMARY KEY AUTOINCREMENT,
          date      TEXT    NOT NULL UNIQUE,
          word      TEXT    NOT NULL,
          unlock    TEXT,
          rudy_lies INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE xmas_custom_words (
          word TEXT PRIMARY KEY
        );
        CREATE TABLE xmas_word_guesses (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          word_id    INTEGER NOT NULL REFERENCES xmas_words(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          guess      TEXT    NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
        CREATE INDEX idx_xmas_word_guesses ON xmas_word_guesses(word_id, user_id);
        CREATE TABLE xmas_word_grants (
          word_id INTEGER NOT NULL REFERENCES xmas_words(id) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          kind    TEXT    NOT NULL CHECK (kind IN ('puzzle', 'clue')),
          PRIMARY KEY (word_id, user_id, kind)
        );
        CREATE TABLE xmas_word_seen (
          word_id INTEGER NOT NULL REFERENCES xmas_words(id) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          kind    TEXT    NOT NULL CHECK (kind IN ('puzzle', 'clue')),
          PRIMARY KEY (word_id, user_id, kind)
        );
        CREATE TABLE xmas_visits (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          opened     INTEGER NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        )
      `)
    },
  },
  {
    // Game engine: clues (on a gift, a place tag, a typed answer or a time),
    // per-player texts, who found what, answer attempts, box-ID failsafes.
    id: '0049_xmas_game',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_clues (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          kind          TEXT    NOT NULL CHECK (kind IN ('gift', 'place', 'step', 'timed')),
          label         TEXT    NOT NULL,
          text          TEXT,
          prompt        TEXT,
          answer        TEXT,
          release_at    TEXT,
          needs_start   INTEGER NOT NULL DEFAULT 0,
          requires_id   INTEGER REFERENCES xmas_clues(id) ON DELETE SET NULL,
          gift_id       INTEGER UNIQUE REFERENCES xmas_gifts(id) ON DELETE CASCADE,
          public_id     TEXT    UNIQUE REFERENCES xmas_tags(public_id) ON DELETE SET NULL,
          opens_gift_id INTEGER REFERENCES xmas_gifts(id) ON DELETE SET NULL
        );
        CREATE TABLE xmas_clue_texts (
          clue_id INTEGER NOT NULL REFERENCES xmas_clues(id) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          text    TEXT    NOT NULL,
          PRIMARY KEY (clue_id, user_id)
        );
        CREATE TABLE xmas_clue_finds (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          clue_id    INTEGER NOT NULL REFERENCES xmas_clues(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          source     TEXT    NOT NULL CHECK (source IN ('scan', 'answer', 'admin')),
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          UNIQUE (clue_id, user_id, source)
        );
        CREATE TABLE xmas_clue_attempts (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          clue_id    INTEGER NOT NULL REFERENCES xmas_clues(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          answer     TEXT    NOT NULL,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
        CREATE TABLE xmas_clue_seen (
          clue_id INTEGER NOT NULL REFERENCES xmas_clues(id) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          state   TEXT    NOT NULL CHECK (state IN ('answer', 'unlocked')),
          PRIMARY KEY (clue_id, user_id, state)
        );
        CREATE TABLE xmas_gift_failsafes (
          gift_id    INTEGER PRIMARY KEY REFERENCES xmas_gifts(id) ON DELETE CASCADE,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
        CREATE TABLE xmas_game_settings (
          id         INTEGER PRIMARY KEY CHECK (id = 1),
          data       TEXT NOT NULL,
          started_at TEXT
        )
      `)
    },
  },
  {
    // Connections mini game: puzzles (four named groups of four words, as JSON),
    // each player's guesses and retries, the admin's unlocks and what was seen.
    id: '0050_xmas_connections',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_conn_puzzles (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          release_date  TEXT    NOT NULL,
          needs_start   INTEGER NOT NULL DEFAULT 0,
          unlock        TEXT,
          retry_minutes INTEGER NOT NULL DEFAULT 0,
          word_groups   TEXT    NOT NULL
        );
        CREATE TABLE xmas_conn_guesses (
          id         INTEGER PRIMARY KEY AUTOINCREMENT,
          puzzle_id  INTEGER NOT NULL REFERENCES xmas_conn_puzzles(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          words      TEXT,
          level      INTEGER,
          created_at TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
        CREATE INDEX idx_xmas_conn_guesses ON xmas_conn_guesses(puzzle_id, user_id);
        CREATE TABLE xmas_conn_grants (
          puzzle_id INTEGER NOT NULL REFERENCES xmas_conn_puzzles(id) ON DELETE CASCADE,
          user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          kind      TEXT    NOT NULL CHECK (kind IN ('puzzle', 'clue')),
          PRIMARY KEY (puzzle_id, user_id, kind)
        );
        CREATE TABLE xmas_conn_seen (
          puzzle_id INTEGER NOT NULL REFERENCES xmas_conn_puzzles(id) ON DELETE CASCADE,
          user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          kind      TEXT    NOT NULL CHECK (kind IN ('puzzle', 'clue')),
          PRIMARY KEY (puzzle_id, user_id, kind)
        )
      `)
    },
  },
  {
    // One account per email address, ignoring case (and Gmail's dot/plus rules).
    // Adds an index only; no row is rewritten. If existing accounts already
    // collide, report them and leave the index off: never merge, and don't stop
    // the server (PM2 would restart it forever, taking every app down).
    id: '0051_users_email_unique_normalized',
    up: (db) => {
      const normalized = normalizedEmailSql('email')
      const collisions = db
        .prepare(
          `SELECT group_concat('id=' || id || ' ' || email, ', ') AS accounts
           FROM users GROUP BY ${normalized} HAVING COUNT(*) > 1`
        )
        .all() as { accounts: string }[]
      if (collisions.length > 0) {
        console.error(
          '[migration 0051_users_email_unique_normalized] NOT APPLIED: these accounts have the same email address ' +
            'once normalized. Change or delete all but one in each line, then restart. Nothing was merged or changed.\n' +
            collisions.map((c) => `  ${c.accounts}`).join('\n')
        )
        return false
      }
      db.exec(`CREATE UNIQUE INDEX idx_users_email_normalized ON users (${normalized})`)
    },
  },
  {
    // Where the tag sits on the box: the admin's own reference, never shown to players.
    id: '0052_xmas_gift_tag_location',
    up: (db) => {
      db.exec('ALTER TABLE xmas_gifts ADD COLUMN tag_location TEXT')
    },
  },
  {
    // Every wrapping paper is stored lowercase (the canonical list is lowercase).
    id: '0053_xmas_paper_lowercase',
    up: (db) => {
      db.exec("UPDATE xmas_gifts SET paper = lower(trim(paper)) WHERE paper IS NOT NULL")
    },
  },
  {
    // The one word of a Connections grid whose tile is broken; NULL for none.
    id: '0054_xmas_conn_broken_word',
    up: (db) => {
      db.exec('ALTER TABLE xmas_conn_puzzles ADD COLUMN broken_word TEXT')
    },
  },
  {
    // Gifts to be opened together: gifts with the same number are one set; NULL for none.
    id: '0055_xmas_gift_open_set',
    up: (db) => {
      db.exec('ALTER TABLE xmas_gifts ADD COLUMN open_set INTEGER')
    },
  },
  {
    // Present opening: box size (S, M or L), the gift to be opened before this one,
    // and when and by whom it was opened. All NULL until set.
    id: '0056_xmas_gift_opening',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_gifts ADD COLUMN size TEXT;
        ALTER TABLE xmas_gifts ADD COLUMN open_after INTEGER;
        ALTER TABLE xmas_gifts ADD COLUMN opened_at TEXT;
        ALTER TABLE xmas_gifts ADD COLUMN opened_by INTEGER;
      `)
    },
  },
  {
    // When the admin unlocked a present for its recipient ahead of present opening.
    // NULL is locked.
    id: '0057_xmas_gift_unlocked',
    up: (db) => {
      db.exec('ALTER TABLE xmas_gifts ADD COLUMN unlocked_at TEXT')
    },
  },
  {
    // Drops the unused tag location. A value that is there after all moves to the gift's
    // notes first, so nothing is lost and the server still starts.
    id: '0058_xmas_gift_drop_tag_location',
    up: (db) => {
      db.transaction(() => {
        db.exec(`
          UPDATE xmas_gifts
             SET notes = CASE WHEN COALESCE(notes, '') = '' THEN '' ELSE notes || char(10) END
                         || 'Tag location: ' || tag_location
           WHERE trim(COALESCE(tag_location, '')) <> '';
          ALTER TABLE xmas_gifts DROP COLUMN tag_location;
        `)
      })()
    },
  },
  {
    // The first day of the players' advent calendar, one row once the admin has saved it.
    id: '0059_xmas_calendar',
    up: (db) => {
      db.exec('CREATE TABLE xmas_calendar (id INTEGER PRIMARY KEY CHECK (id = 1), start_date TEXT NOT NULL)')
    },
  },
  {
    // A fake "today" for previewing the xmas site, one row while set. Ignored outside development.
    id: '0060_xmas_dev_today',
    up: (db) => {
      db.exec('CREATE TABLE xmas_dev_today (id INTEGER PRIMARY KEY CHECK (id = 1), date TEXT NOT NULL)')
    },
  },
  {
    // The admin's family-wide "used" mark on each clue source, and when an
    // unlock was given (for the player's clue list; older grants have none).
    id: '0061_xmas_used_clues',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_clues ADD COLUMN used_at TEXT;
        ALTER TABLE xmas_words ADD COLUMN used_at TEXT;
        ALTER TABLE xmas_conn_puzzles ADD COLUMN used_at TEXT;
        ALTER TABLE xmas_word_grants ADD COLUMN granted_at TEXT;
        ALTER TABLE xmas_conn_grants ADD COLUMN granted_at TEXT;
      `)
    },
  },
  {
    // Rudy's taunts as one JSON document; no row means the built-in lines.
    id: '0062_xmas_taunts',
    up: (db) => {
      db.exec('CREATE TABLE xmas_taunts (id INTEGER PRIMARY KEY CHECK (id = 1), doc TEXT NOT NULL)')
    },
  },
  {
    // Players the admin has made the games easier for: a row means on. A
    // setting, not play history.
    id: '0063_xmas_easier_mode',
    up: (db) => {
      db.exec('CREATE TABLE xmas_easier_mode (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE)')
    },
  },
  {
    // Snowflake: puzzles by date (content), with the dictionary words each one
    // accepts worked out when saved; finds and hints are play history.
    id: '0064_xmas_snowflake',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_snowflakes (
          date     TEXT PRIMARY KEY,
          letters  TEXT NOT NULL,
          centre   TEXT NOT NULL,
          words    TEXT NOT NULL,
          accepted TEXT NOT NULL,
          unlock   TEXT
        );
        CREATE TABLE xmas_snowflake_finds (
          id         INTEGER PRIMARY KEY,
          date       TEXT NOT NULL REFERENCES xmas_snowflakes(date) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          word       TEXT NOT NULL,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
          UNIQUE (date, user_id, word)
        );
        CREATE TABLE xmas_snowflake_hints (
          date    TEXT NOT NULL REFERENCES xmas_snowflakes(date) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          PRIMARY KEY (date, user_id)
        );
      `)
    },
  },
  {
    // Which Snowflake puzzles and unlocks each player has looked at, for NEW.
    id: '0065_xmas_snowflake_seen',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_snowflake_seen (
          date    TEXT NOT NULL REFERENCES xmas_snowflakes(date) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          kind    TEXT NOT NULL CHECK (kind IN ('puzzle', 'clue')),
          PRIMARY KEY (date, user_id, kind)
        );
      `)
    },
  },
  {
    // The points that solve a Snowflake with no clue words; NULL for one with them.
    id: '0066_xmas_snowflake_goal',
    up: (db) => {
      db.exec('ALTER TABLE xmas_snowflakes ADD COLUMN goal INTEGER')
    },
  },
  {
    // `words` are now the bonus words; `clues` are those of them that are clue
    // words. Puzzles already saved had only clue words.
    id: '0067_xmas_snowflake_clues',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_snowflakes ADD COLUMN clues TEXT NOT NULL DEFAULT '[]';
        UPDATE xmas_snowflakes SET clues = words;
      `)
    },
  },
  {
    // The system is restored by the admin's switch only, never by date: drop the
    // saved stage 4 date, so it starts off.
    id: '0068_xmas_restore_switch',
    up: (db) => {
      db.exec(`UPDATE xmas_settings SET data = json_remove(data, '$.stageDates.restored', '$.restored')`)
    },
  },
  {
    // The GIFTNET Terminal's display-only pass: one Terminal at a time, hash only.
    id: '0069_xmas_terminal',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_terminal (
          id         INTEGER PRIMARY KEY CHECK (id = 1),
          pass_hash  TEXT NOT NULL,
          created_at TEXT NOT NULL
        )
      `)
    },
  },
  {
    // The Christmas Eve finale: its switch (no row means off), the list of games
    // and each game's own run. A game with no run has not been played.
    id: '0070_xmas_finale',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_finale_games (
          id             INTEGER PRIMARY KEY AUTOINCREMENT,
          kind           TEXT NOT NULL,
          title          TEXT NOT NULL,
          text           TEXT NOT NULL DEFAULT '',
          settings       TEXT NOT NULL DEFAULT '{}',
          position       INTEGER NOT NULL,
          restore_system INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE xmas_finale_runs (
          game_id     INTEGER PRIMARY KEY REFERENCES xmas_finale_games(id) ON DELETE CASCADE,
          status      TEXT NOT NULL CHECK (status IN ('running', 'solved', 'ended-early', 'skipped')),
          step        INTEGER NOT NULL DEFAULT 0,
          started_at  TEXT,
          finished_at TEXT
        );
        CREATE TABLE xmas_finale (
          id              INTEGER PRIMARY KEY CHECK (id = 1),
          is_on           INTEGER NOT NULL DEFAULT 0,
          current_game_id INTEGER REFERENCES xmas_finale_games(id) ON DELETE SET NULL
        );
      `)
    },
  },
  {
    // What each player did in a finale game's run (cleared with the run), and
    // whether the human has asked the TV for the status board.
    id: '0071_xmas_finale_actions',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_finale_actions (
          game_id INTEGER NOT NULL REFERENCES xmas_finale_runs(game_id) ON DELETE CASCADE,
          step    INTEGER NOT NULL,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          value   TEXT NOT NULL,
          at      TEXT NOT NULL,
          PRIMARY KEY (game_id, step, user_id)
        );
        ALTER TABLE xmas_finale ADD COLUMN board INTEGER NOT NULL DEFAULT 0;
      `)
    },
  },
  {
    // Clue tags (`/c/<id>`) and tag puzzles. Stands alone: it depends on no
    // table of 0070 or 0071, which may run after it.
    id: '0072_xmas_clue_tags',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_clue_tags (
          public_id  TEXT NOT NULL PRIMARY KEY,
          written_at TEXT,
          created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
        );
        CREATE TABLE xmas_tag_puzzles (
          id        INTEGER PRIMARY KEY AUTOINCREMENT,
          name      TEXT NOT NULL,
          launch_at TEXT NOT NULL,
          too_early TEXT
        );
        CREATE TABLE xmas_puzzle_tags (
          id        INTEGER PRIMARY KEY AUTOINCREMENT,
          puzzle_id INTEGER NOT NULL REFERENCES xmas_tag_puzzles(id) ON DELETE CASCADE,
          public_id TEXT NOT NULL UNIQUE REFERENCES xmas_clue_tags(public_id),
          label     TEXT NOT NULL,
          correct   INTEGER NOT NULL,
          message   TEXT NOT NULL,
          used      INTEGER NOT NULL DEFAULT 0
        );
        CREATE TABLE xmas_tag_opens (
          id        INTEGER PRIMARY KEY AUTOINCREMENT,
          public_id TEXT NOT NULL REFERENCES xmas_clue_tags(public_id),
          user_id   INTEGER NOT NULL,
          outcome   TEXT NOT NULL,
          opened_at TEXT NOT NULL
        );
        CREATE TABLE xmas_tag_seen (
          tag_id  INTEGER NOT NULL REFERENCES xmas_puzzle_tags(id) ON DELETE CASCADE,
          user_id INTEGER NOT NULL,
          PRIMARY KEY (tag_id, user_id)
        );
      `)
    },
  },
  {
    // Tag puzzles that wait for another puzzle. The triggers drop a requirement
    // whose puzzle is deleted, so a reused ID never takes its place. Needs no
    // table of 0070 or 0071.
    id: '0073_xmas_tag_opens_after',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_tag_puzzles ADD COLUMN opens_after_type TEXT;
        ALTER TABLE xmas_tag_puzzles ADD COLUMN opens_after_id INTEGER;
        ALTER TABLE xmas_tag_puzzles ADD COLUMN opens_after_lost INTEGER NOT NULL DEFAULT 0;
        CREATE TRIGGER xmas_tag_gate_word AFTER DELETE ON xmas_words BEGIN
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'word' AND opens_after_id = OLD.id;
        END;
        CREATE TRIGGER xmas_tag_gate_connections AFTER DELETE ON xmas_conn_puzzles BEGIN
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'connections' AND opens_after_id = OLD.id;
        END;
        CREATE TRIGGER xmas_tag_gate_snowflake AFTER DELETE ON xmas_snowflakes BEGIN
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'snowflake' AND opens_after_id = CAST(replace(OLD.date, '-', '') AS INTEGER);
        END;
        CREATE TRIGGER xmas_tag_gate_hunt AFTER DELETE ON xmas_clues BEGIN
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'hunt' AND opens_after_id = OLD.id;
        END;
        CREATE TRIGGER xmas_tag_gate_tag AFTER DELETE ON xmas_tag_puzzles BEGIN
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'tag' AND opens_after_id = OLD.id;
        END;
      `)
    },
  },
  {
    // When a finale game's step stops taking answers; null when it is not timed.
    id: '0074_xmas_finale_step_time',
    up: (db) => {
      db.exec(`ALTER TABLE xmas_finale_runs ADD COLUMN step_ends_at TEXT`)
    },
  },
  {
    // The story's puzzles ("mysteries" in code, to keep them apart from the
    // daily games): their clues and who solved each when. Makes Puzzle 1, solved
    // by a family member's first present scan, with the solves there are so far.
    id: '0075_xmas_mysteries',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_mysteries (
          id            INTEGER PRIMARY KEY AUTOINCREMENT,
          name          TEXT NOT NULL,
          note          TEXT NOT NULL DEFAULT '',
          solution_type TEXT NOT NULL CHECK (solution_type IN ('scan', 'tag', 'step', 'admin')),
          solution_id   INTEGER
        );
        CREATE TABLE xmas_mystery_clues (
          mystery_id INTEGER NOT NULL REFERENCES xmas_mysteries(id) ON DELETE CASCADE,
          source     TEXT NOT NULL CHECK (source IN ('word', 'connections', 'snowflake', 'hunt', 'tag')),
          source_id  INTEGER NOT NULL,
          PRIMARY KEY (mystery_id, source, source_id)
        );
        CREATE TABLE xmas_mystery_solves (
          mystery_id INTEGER NOT NULL REFERENCES xmas_mysteries(id) ON DELETE CASCADE,
          user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          solved_at  TEXT NOT NULL,
          how        TEXT NOT NULL CHECK (how IN ('scan', 'tag', 'step', 'admin')),
          PRIMARY KEY (mystery_id, user_id)
        );
      `)
      const id = db.prepare(`INSERT INTO xmas_mysteries (name, solution_type) VALUES ('How to register gifts', 'scan')`).run()
        .lastInsertRowid
      // The family as the xmas app finds it: the admin's own scans make no solve.
      db.prepare(
        `INSERT INTO xmas_mystery_solves (mystery_id, user_id, solved_at, how)
         SELECT ?, user_id, MIN(scanned_at), 'scan' FROM xmas_scans
          WHERE user_id != 1 AND user_id IN (
            SELECT user_id FROM group_members WHERE group_id = (
              SELECT id FROM groups WHERE lower(trim(name)) IN ('branams', 'branam')
               ORDER BY created_by_user_id = 1 DESC, lower(trim(name)) = 'branams' DESC, id LIMIT 1))
          GROUP BY user_id`
      ).run(id)
    },
  },
  {
    // What a player reads as where a clue tag's clue came from.
    id: '0076_xmas_puzzle_tag_from',
    up: (db) => {
      db.exec(`ALTER TABLE xmas_puzzle_tags ADD COLUMN from_text TEXT NOT NULL DEFAULT ''`)
    },
  },
  {
    // Typed steps that wait for a story puzzle. A deleted story puzzle leaves a
    // step closed; a tag puzzle loses its requirement, as for any other one.
    id: '0077_xmas_step_opens_after',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_clues ADD COLUMN opens_after_type TEXT;
        ALTER TABLE xmas_clues ADD COLUMN opens_after_id INTEGER;
        ALTER TABLE xmas_clues ADD COLUMN opens_after_lost INTEGER NOT NULL DEFAULT 0;
        CREATE TRIGGER xmas_gate_mystery AFTER DELETE ON xmas_mysteries BEGIN
          UPDATE xmas_clues SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'mystery' AND opens_after_id = OLD.id;
          UPDATE xmas_tag_puzzles SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'mystery' AND opens_after_id = OLD.id;
        END;
      `)
    },
  },
  {
    // Players who may type a code instead of holding a phone to it: a row means
    // on. A setting, not play history.
    id: '0078_xmas_type_code',
    up: (db) => {
      db.exec('CREATE TABLE xmas_type_code (user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE)')
    },
  },
  {
    // A read-only API key may only GET and HEAD. Existing keys stay as they were.
    id: '0080_api_token_read_only',
    up: (db) => {
      db.exec('ALTER TABLE api_tokens ADD COLUMN read_only INTEGER NOT NULL DEFAULT 0')
    },
  },
  {
    id: '0081_xmas_step_answer_from',
    up: (db) => {
      db.exec('ALTER TABLE xmas_clues ADD COLUMN answer_from TEXT')
    },
  },
  {
    // When a story puzzle shows as unlocked. opens_after_id has no foreign key:
    // a deleted requirement keeps the puzzle closed.
    id: '0082_xmas_mystery_opening',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_mysteries ADD COLUMN opens_always INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE xmas_mysteries ADD COLUMN opens_at TEXT;
        ALTER TABLE xmas_mysteries ADD COLUMN opens_after_id INTEGER;
        UPDATE xmas_mysteries SET opens_always = 1
         WHERE id = (SELECT MIN(id) FROM xmas_mysteries WHERE solution_type = 'scan');
      `)
    },
  },
  {
    // Several GIFTNET Terminals at once, each with its own pass (hash only).
    // The pass there now is kept, so the TV stays connected.
    id: '0083_xmas_terminals',
    up: (db) => {
      db.transaction(() => {
        db.exec(`
          CREATE TABLE xmas_terminal_many (
            id           INTEGER PRIMARY KEY AUTOINCREMENT,
            pass_hash    TEXT NOT NULL UNIQUE,
            created_at   TEXT NOT NULL,
            last_seen_at TEXT
          );
          INSERT INTO xmas_terminal_many (id, pass_hash, created_at) SELECT id, pass_hash, created_at FROM xmas_terminal;
          DROP TABLE xmas_terminal;
          ALTER TABLE xmas_terminal_many RENAME TO xmas_terminal;
        `)
      })()
    },
  },
  {
    // Tag puzzles that are "scan every tag, then put in order": what players
    // call each item, its place in the right order, and their wrong and right
    // tries (play history).
    id: '0084_xmas_tag_order',
    up: (db) => {
      db.exec(`
        ALTER TABLE xmas_tag_puzzles ADD COLUMN ordered INTEGER NOT NULL DEFAULT 0;
        ALTER TABLE xmas_puzzle_tags ADD COLUMN name TEXT NOT NULL DEFAULT '';
        ALTER TABLE xmas_puzzle_tags ADD COLUMN position INTEGER NOT NULL DEFAULT 0;
        CREATE TABLE xmas_tag_order_tries (
          id        INTEGER PRIMARY KEY AUTOINCREMENT,
          puzzle_id INTEGER NOT NULL REFERENCES xmas_tag_puzzles(id) ON DELETE CASCADE,
          user_id   INTEGER NOT NULL,
          tried     TEXT NOT NULL,
          tried_at  TEXT NOT NULL
        );
      `)
    },
  },
  {
    // A present's clue may wait until every player has solved its story puzzle.
    id: '0085_xmas_clue_opens_after_everyone',
    up: (db) => {
      db.exec('ALTER TABLE xmas_clues ADD COLUMN opens_after_everyone INTEGER NOT NULL DEFAULT 0')
    },
  },
  {
    // Easier mode hints: one ordered list per daily password (key: date), Connections
    // grid (key: id) and Snowflake (key: date), and how many each player has opened.
    id: '0086_xmas_hints',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_hints (
          game  TEXT NOT NULL CHECK (game IN ('words', 'connections', 'snowflakes')),
          key   TEXT NOT NULL,
          hints TEXT NOT NULL DEFAULT '[]',
          PRIMARY KEY (game, key)
        );
        CREATE TABLE xmas_hints_opened (
          game    TEXT NOT NULL,
          key     TEXT NOT NULL,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          opened  INTEGER NOT NULL DEFAULT 0,
          PRIMARY KEY (game, key, user_id)
        );
      `)
    },
  },
  {
    // A Snowflake player's presses for a bonus word's centre-letter pattern.
    id: '0087_xmas_snowflake_pattern_hints',
    up: (db) => {
      db.exec(`
        CREATE TABLE xmas_snowflake_pattern_hints (
          id      INTEGER PRIMARY KEY,
          date    TEXT NOT NULL REFERENCES xmas_snowflakes(date) ON DELETE CASCADE,
          user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
          word    TEXT NOT NULL,
          UNIQUE (date, user_id, word)
        );
      `)
    },
  },
  {
    // Typed steps may wait for a daily game too: deleting it leaves them closed.
    id: '0088_xmas_step_daily_gates',
    up: (db) => {
      db.exec(`
        CREATE TRIGGER xmas_step_gate_word AFTER DELETE ON xmas_words BEGIN
          UPDATE xmas_clues SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'word' AND opens_after_id = OLD.id;
        END;
        CREATE TRIGGER xmas_step_gate_connections AFTER DELETE ON xmas_conn_puzzles BEGIN
          UPDATE xmas_clues SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'connections' AND opens_after_id = OLD.id;
        END;
        CREATE TRIGGER xmas_step_gate_snowflake AFTER DELETE ON xmas_snowflakes BEGIN
          UPDATE xmas_clues SET opens_after_type = NULL, opens_after_id = NULL, opens_after_lost = 1
           WHERE opens_after_type = 'snowflake' AND opens_after_id = CAST(replace(OLD.date, '-', '') AS INTEGER);
        END;
      `)
    },
  },
]

function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id         TEXT NOT NULL PRIMARY KEY,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `)

  const applied = new Set(
    (db.prepare('SELECT id FROM schema_migrations').all() as { id: string }[]).map(r => r.id)
  )
  const record = db.prepare('INSERT INTO schema_migrations (id) VALUES (?)')

  for (const migration of MIGRATIONS) {
    if (!applied.has(migration.id)) {
      if (migration.up(db) !== false) record.run(migration.id)
    }
  }
}

export function migrate(db: Database.Database): void {
  runMigrations(db)
}

export function getLatestMigration(db: Database.Database): string | null {
  try {
    const row = db
      .prepare('SELECT id FROM schema_migrations ORDER BY id DESC LIMIT 1')
      .get() as { id: string } | undefined
    return row?.id ?? null
  } catch {
    return null
  }
}
