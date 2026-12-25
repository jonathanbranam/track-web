import type { TvHold } from '../utils/xmasTvHold'
import type { PictureChoice } from '../utils/xmasPictures'
import type { TestRun } from '../utils/xmasTestMode'
import type { XmasTaunts } from '../utils/xmasTaunts'
import type { XmasStatus } from '../utils/xmasStatus'
import type { XmasSystemSettings } from '../utils/xmasSystem'
import type { TurnRound } from '../utils/xmasTurns'
export interface User {
  id: number
  email: string
  passwordHash: string
  displayName: string | null
}

export interface TimeEntry {
  id: number
  userId: number
  appId: string
  description: string
  tags: string
  startedAt: string   // ISO UTC
  endedAt: string | null  // ISO UTC, null = running
  createdAt: string
}

export interface CreateEntryInput {
  userId: number
  appId: string
  description: string
  tags: string
  startedAt: string
}

export interface UserSummary {
  id: number
  email: string
  displayName: string | null
  createdAt: string
}

export interface IUserRepository {
  findByEmail(email: string): User | null
  emailTaken(email: string): boolean
  findById(id: number): User | null
  upsert(email: string, passwordHash: string): User
  listAll(): UserSummary[]
  createUser(email: string, passwordHash: string, displayName: string | null): UserSummary
  deleteUser(id: number): boolean
  /** Updates password hash and deletes all of the user's sessions atomically, invalidating every active session. */
  updatePassword(id: number, passwordHash: string): boolean
  updateDisplayName(id: number, displayName: string): boolean
}

export interface IEntryRepository {
  create(input: CreateEntryInput): TimeEntry
  findById(id: number): TimeEntry | null
  getRunning(userId: number): TimeEntry | null
  getLatestEnded(userId: number): TimeEntry | null
  update(id: number, data: { startedAt?: string; endedAt?: string; description?: string; tags?: string }): TimeEntry | null
  delete(id: number): boolean
  listByDay(userId: number, startUtc: string, endUtc: string): TimeEntry[]
  getPreviousEntry(userId: number, entryId: number): TimeEntry | null
  getNextEntry(userId: number, entryId: number): TimeEntry | null
}

// Social types

export interface SocialUser {
  id: number
  email: string
  displayName: string
}

export interface Connection {
  user: SocialUser
  connectedAt: string
}

export interface InviteCode {
  id: number
  code: string
  createdByUserId: number
  createdAt: string
  expiresAt: string
  usedByUserId: number | null
  usedAt: string | null
}

export interface ConnectionRequest {
  id: number
  fromUserId: number
  toUserId: number
  createdAt: string
  expiresAt: string
  respondedAt: string | null
  status: 'pending' | 'accepted' | 'declined'
}

export interface ConnectionRequestWithUser extends ConnectionRequest {
  user: SocialUser
}

export interface Group {
  id: number
  name: string
  description: string | null
  createdByUserId: number
  createdAt: string
}

export interface GroupMember {
  id: number
  email: string
  displayName: string
  connected: boolean
}

export interface ISocialRepository {
  // Connections
  getConnections(userId: number): Connection[]
  isConnected(userA: number, userB: number): boolean
  createConnection(userA: number, userB: number): void
  deleteConnection(userA: number, userB: number): boolean

  // Invite codes
  createInviteCode(userId: number, code: string, expiresAt: string): InviteCode
  listInviteCodes(userId: number): InviteCode[]
  getInviteCodeByToken(code: string): InviteCode | null
  markCodeUsed(codeId: number, usedByUserId: number, usedAt: string): void
  deleteInviteCode(codeId: number): boolean

  // Connection requests
  createRequest(fromUserId: number, toUserId: number, expiresAt: string): ConnectionRequest
  getActiveRequest(fromUserId: number, toUserId: number): ConnectionRequest | null
  pruneStaleRequests(fromUserId: number, toUserId: number): void
  getPendingIncoming(userId: number): ConnectionRequestWithUser[]
  getSentRequests(userId: number): ConnectionRequestWithUser[]
  respondToRequest(requestId: number, status: 'accepted' | 'declined', respondedAt: string): ConnectionRequest | null

  // Groups
  createGroup(name: string, description: string | null, createdByUserId: number): Group
  getGroup(groupId: number): Group | null
  listGroupsForUser(userId: number): Group[]
  updateGroup(groupId: number, data: { name?: string; description?: string | null }): Group | null
  deleteGroup(groupId: number): void

  // Group membership
  addMember(groupId: number, userId: number): void
  removeMember(groupId: number, userId: number): void
  isMember(groupId: number, userId: number): boolean
  getMembersWithConnectionStatus(groupId: number, requestingUserId: number): GroupMember[]

  // User queries
  getConnectableUsers(userId: number): SocialUser[]
  getVisibleCoMembers(userId: number): SocialUser[]

  // Shared group check
  shareAGroup(userA: number, userB: number): boolean
}

// Watch app types

export interface Tag {
  id: number
  name: string
  category: string
}

export interface Movie {
  id: number
  title: string
  runtimeMinutes: number | null
  releaseYear: number | null
  tmdbId: number | null
  description: string | null
  streaming: string | null
  addedByUserId: number
  createdAt: string
  tags: Tag[]
}

export interface MovieSeries {
  id: number
  name: string
  entries: Array<{ movieId: number; position: number; title: string }>
}

export interface UserMovie {
  userId: number
  movieId: number
  state: 'unseen' | 'watched' | 'would_watch_again'
  rating: number | null
  addedAt: string
  movie: Movie
}

export interface TvSeries {
  id: number
  title: string
  streaming: string | null
  episodeRuntimeMinutes: number | null
  seasonCount: number | null
  releaseYear: number | null
  tmdbId: number | null
  description: string | null
  addedByUserId: number
  createdAt: string
  tags: Tag[]
}

export interface UserTvSeries {
  userId: number
  seriesId: number
  state: 'unseen' | 'watching' | 'watched' | 'would_watch_again'
  rating: number | null
  currentSeason: number | null
  currentEpisode: number | null
  addedAt: string
  series: TvSeries
}

export interface WatchEvent {
  id: number
  title: string
  scheduledDate: string
  createdByUserId: number
  createdAt: string
  completedAt: string | null
}

export interface WatchEventInvite {
  eventId: number
  userId: number
  attendance: 'yes' | 'no' | 'maybe' | null
}

export interface WatchEventCandidate {
  id: number
  eventId: number
  itemType: 'movie' | 'tv'
  movieId: number | null
  seriesId: number | null
  suggestedByUserId: number
  suggestedAt: string
}

export interface WatchEventVote {
  eventId: number
  candidateId: number
  userId: number
  vote: number
}

export interface WatchEventSelection {
  eventId: number
  candidateId: number
  episodeMode: 'latest' | 'specific' | null
  seasonFrom: number | null
  episodeFrom: number | null
  seasonTo: number | null
  episodeTo: number | null
}

export interface RatingItem {
  id: number
  mediaType: 'movie' | 'tv'
  title: string
  year: number | null
  streaming: string | null
  rating: number | null
  seen: boolean
  again: boolean
  watching: boolean
  season?: number | null
  episode?: number | null
}

export interface IMovieRepository {
  // Tags
  listTags(): Tag[]
  createTag(name: string): Tag

  // Catalog
  listMovies(q?: string, tag?: string): Movie[]
  getMovie(id: number): Movie | null
  createMovie(data: {
    title: string
    runtimeMinutes?: number | null
    releaseYear?: number | null
    tmdbId?: number | null
    description?: string | null
    streaming?: string | null
    addedByUserId: number
    tagIds?: number[]
  }): Movie
  updateMovie(id: number, data: {
    title?: string
    runtimeMinutes?: number | null
    releaseYear?: number | null
    description?: string | null
    streaming?: string | null
    tagIds?: number[]
  }): Movie | null

  // Series
  listSeries(): MovieSeries[]
  createSeries(name: string): MovieSeries
  updateSeries(id: number, data: {
    name?: string
    entries?: Array<{ movieId: number; position: number }>
  }): MovieSeries | null

  // Watchlist
  getWatchlist(userId: number): UserMovie[]
  upsertWatchlistEntry(userId: number, movieId: number, data: {
    state: 'unseen' | 'watched' | 'would_watch_again'
    rating?: number | null
  }): UserMovie
  deleteWatchlistEntry(userId: number, movieId: number): boolean
  applyWatchedTransition(userId: number, movieId: number): void
  getMovieRatings(userId: number): RatingItem[]
  getUserMovieRating(userId: number, movieId: number): number | null
  setMovieRatingIfNull(userId: number, movieId: number, rating: number): void
}

export interface ITvRepository {
  // Catalog
  listSeries(q?: string, tag?: string): TvSeries[]
  getSeries(id: number): TvSeries | null
  createSeries(data: {
    title: string
    streaming?: string | null
    episodeRuntimeMinutes?: number | null
    seasonCount?: number | null
    releaseYear?: number | null
    tmdbId?: number | null
    description?: string | null
    addedByUserId: number
    tagIds?: number[]
  }): TvSeries
  updateSeries(id: number, data: {
    title?: string
    streaming?: string | null
    episodeRuntimeMinutes?: number | null
    seasonCount?: number | null
    releaseYear?: number | null
    description?: string | null
    tagIds?: number[]
  }): TvSeries | null

  // Watchlist
  getWatchlist(userId: number): UserTvSeries[]
  upsertWatchlistEntry(userId: number, seriesId: number, data: {
    state: 'unseen' | 'watching' | 'watched' | 'would_watch_again'
    rating?: number | null
    currentSeason?: number | null
    currentEpisode?: number | null
  }): UserTvSeries
  deleteWatchlistEntry(userId: number, seriesId: number): boolean
  applyWatchingTransition(userId: number, seriesId: number, seasonTo: number | null, episodeTo: number | null): void
  getTvRatings(userId: number): RatingItem[]
  getUserTvRating(userId: number, seriesId: number): number | null
  setTvRatingIfNull(userId: number, seriesId: number, rating: number): void
}

export interface IWatchEventRepository {
  listEvents(userId: number, filter?: 'active' | 'completed-recent'): WatchEvent[]
  getEvent(id: number): WatchEvent | null
  deleteEvent(id: number): void
  clearSelection(eventId: number): void
  reopenEvent(eventId: number): void
  patchEvent(id: number, data: { title?: string; scheduledDate?: string }): WatchEvent
  createEvent(data: {
    title: string
    scheduledDate: string
    createdByUserId: number
    inviteeUserIds: number[]
  }): WatchEvent
  getEventDetail(id: number): {
    event: WatchEvent
    invites: Array<WatchEventInvite & { displayName: string; email: string }>
    candidates: Array<WatchEventCandidate & { votes: WatchEventVote[]; movieTitle?: string; seriesTitle?: string }>
    selection: WatchEventSelection | null
  } | null

  // Invites
  isInvited(eventId: number, userId: number): boolean
  upsertAttendance(eventId: number, userId: number, attendance: 'yes' | 'no' | 'maybe'): void
  addInvitee(eventId: number, userId: number): void
  removeInvitee(eventId: number, userId: number): boolean

  // Candidates
  addCandidate(eventId: number, data: {
    itemType: 'movie' | 'tv'
    movieId?: number | null
    seriesId?: number | null
    suggestedByUserId: number
  }): WatchEventCandidate
  getCandidate(id: number): WatchEventCandidate | null
  removeCandidate(candidateId: number): void

  // Votes
  upsertVote(eventId: number, candidateId: number, userId: number, vote: number): void

  // Selection
  upsertSelection(eventId: number, data: {
    candidateId: number
    episodeMode?: 'latest' | 'specific' | null
    seasonFrom?: number | null
    episodeFrom?: number | null
    seasonTo?: number | null
    episodeTo?: number | null
  }): void
  getSelection(eventId: number): WatchEventSelection | null

  // Completion
  completeEvent(eventId: number, completedAt: string): void
  getYesRsvpUserIds(eventId: number): number[]
  getGroupMembers(groupId: number): number[]
  getAllInviteeUserIds(eventId: number): number[]
  getVotesForCandidate(candidateId: number): Array<{ userId: number; vote: number }>
}

export interface Person {
  id: number
  name: string
  tmdbPersonId: number
}

export interface TitleCastEntry {
  personId: number
  role: 'cast' | 'director'
  billingOrder: number
}

export interface CastMember {
  name: string
  tmdbPersonId: number
  role: 'cast' | 'director'
  billingOrder: number
}

// Trips app types

export interface TripMember {
  userId: number
  role: string
  joinedAt: string
}

export interface Trip {
  id: number
  userId: number
  name: string
  destination: string | null
  departureNotes: string | null
  returnNotes: string | null
  nights: number | null
  fullDays: number | null
  startDate: string | null
  endDate: string | null
  infoMarkdown: string | null
  researchMarkdown: string | null
  isCurrent: boolean
  createdAt: string
}

export interface CreateTripInput {
  userId: number
  name: string
  destination?: string | null
  departureNotes?: string | null
  returnNotes?: string | null
  nights?: number | null
  fullDays?: number | null
  startDate?: string | null
  endDate?: string | null
  infoMarkdown?: string | null
  researchMarkdown?: string | null
}

export interface UpdateTripInput {
  name?: string
  destination?: string | null
  departureNotes?: string | null
  returnNotes?: string | null
  nights?: number | null
  fullDays?: number | null
  startDate?: string | null
  endDate?: string | null
  infoMarkdown?: string | null
  researchMarkdown?: string | null
}

export interface TripDay {
  id: number
  tripId: number
  date: string       // YYYY-MM-DD
  title: string
  body: string       // markdown
  weather: string | null
}

export interface ITripDayRepository {
  listByTrip(tripId: number): TripDay[]
  upsertDay(tripId: number, date: string, data: { title?: string; body?: string; weather?: string | null }): TripDay
  generateDays(tripId: number, startDate: string, endDate: string): void
}

export interface PackingItem {
  id: number
  tripId: number
  section: string
  text: string
  position: number
  userId: number | null
}

export interface PackingMemberSummary {
  userId: number
  checked: number
  total: number
}

export interface IPackingStateRepository {
  getState(tripId: number, userId: number): Record<number, boolean>
  setState(itemId: number, userId: number, checked: boolean): void
  getSummary(tripId: number): PackingMemberSummary[]
}

export interface IPackingItemRepository {
  listByTrip(tripId: number, requestingUserId: number): PackingItem[]
  create(tripId: number, data: { section: string; text: string; position: number; userId?: number | null }): PackingItem
  update(id: number, data: { section?: string; text?: string; position?: number; userId?: number | null }): PackingItem | null
  delete(id: number): boolean
  bulkReplace(tripId: number, items: Array<{ id?: number; section: string; text: string; position: number; userId?: number | null }>): PackingItem[]
}

export interface ITripRepository {
  create(input: CreateTripInput): Trip
  list(userId: number): Trip[]
  findById(id: number): Trip | null
  findCurrent(userId: number): Trip | null
  setCurrent(userId: number, tripId: number): Trip | null
  update(id: number, data: UpdateTripInput): Trip | null
  delete(id: number): boolean

  // Membership
  isMember(tripId: number, userId: number): boolean
  getMemberRole(tripId: number, userId: number): string | null
  listMembers(tripId: number): TripMember[]
  addMember(tripId: number, userId: number, role?: string): TripMember
  removeMember(tripId: number, userId: number): boolean
}

export interface ApiToken {
  id: number
  userId: number
  tokenHash: string
  label: string
  expiresAt: string  // ISO UTC
  createdAt: string
  readOnly: boolean  // may only GET and HEAD
}

export interface IApiTokenRepository {
  create(input: { userId: number; tokenHash: string; label: string; expiresAt: string; readOnly?: boolean }): ApiToken
  findByHash(tokenHash: string): ApiToken | null
  listByUser(userId: number): ApiToken[]
  deleteById(id: number, userId: number): boolean
}

export interface Session {
  id: number
  userId: number
  tokenHash: string
  expiresAt: string  // ISO UTC
  userAgent: string | null
  createdAt: string
}

export interface ISessionRepository {
  create(userId: number, tokenHash: string, expiresAt: string, userAgent?: string | null): Session
  findByHash(tokenHash: string): Session | null
  deleteByHash(tokenHash: string): boolean
  /** Deletes all of a user's sessions; returns the number removed. */
  deleteByUser(userId: number): number
  /** Deletes every session whose expires_at is in the past; returns the number removed. */
  pruneExpired(): number
}

export interface ICastRepository {
  upsertPerson(name: string, tmdbPersonId: number): Person
  upsertTitleCast(titleType: 'movie' | 'tv', titleId: number, entries: TitleCastEntry[]): void
  listCast(titleType: 'movie' | 'tv', titleId: number): CastMember[]
}

// Game lobby (multiplayer rooms)

export type RoomStatus = 'waiting' | 'active' | 'finished' | 'canceled'

export interface GameRoomPlayerSummary {
  id: number
  displayName: string
  joinOrder: number
}

export interface GameRoomWithPlayers {
  id: number
  roomCode: string
  gameSlug: string
  name: string
  status: RoomStatus
  desiredPlayers: number
  currentTurnUserId: number | null
  customDetails: unknown | null
  startedAt: string | null
  createdAt: string
  host: { id: number; displayName: string }
  players: GameRoomPlayerSummary[]
}

export interface IGameRoomRepository {
  createRoom(input: {
    gameSlug: string
    hostUserId: number
    desiredPlayers: number
    name: string
    customDetails?: unknown | null
    roomCode: string
  }): GameRoomWithPlayers
  listRooms(gameSlug: string, statuses?: RoomStatus[]): GameRoomWithPlayers[]
  getRoom(code: string): GameRoomWithPlayers | null
  addPlayer(roomId: number, userId: number, joinOrder: number): void
  setStatus(roomId: number, status: RoomStatus): GameRoomWithPlayers
  setStarted(roomId: number, startedAt: string): GameRoomWithPlayers
  roomCodeExists(code: string): boolean
  deleteRoom(code: string): void
}

// Putt-putt tracker

export interface PuttRound {
  id: number
  tripId: number
  name: string
  createdBy: number
  createdAt: string
}

export interface PuttScore {
  roundId: number
  userId: number
  hole: number
  strokes: number
}

export interface PuttMember {
  userId: number
  displayName: string
  role: string
}

export interface IPuttRepository {
  listRounds(tripId: number): PuttRound[]
  createRound(tripId: number, name: string, createdBy: number): PuttRound
  findRound(id: number): PuttRound | null
  deleteRound(id: number): boolean
  listMembers(tripId: number): PuttMember[]
  getScores(roundId: number): PuttScore[]
  upsertScore(roundId: number, userId: number, hole: number, strokes: number): PuttScore
}

// Games leaderboard

export interface GameScore {
  id: number
  userId: number
  gameSlug: string
  mode: string
  level: string
  score: number
  achievedAt: string  // ISO UTC
}

export interface LeaderboardEntry {
  rank: number
  playerName: string
  score: number
}

export interface CreateGameScoreInput {
  userId: number
  gameSlug: string
  mode: string
  level: string
  score: number
  achievedAt: string  // ISO UTC
}

export interface IGameScoreRepository {
  submit(input: CreateGameScoreInput): GameScore
  getLeaderboard(gameSlug: string, mode: string, level: string, limit: number): LeaderboardEntry[]
}

// Score tracker (Play app) — per-round scorekeeping for tabletop/card games

export interface ScorePlayer {
  id: number
  gameId: number
  userId: number | null
  name: string
  position: number
}

export interface ScoreRoundScore {
  playerId: number
  roundNumber: number
  value: number
}

export interface ScoreGame {
  id: number
  userId: number
  name: string
  targetRounds: number | null  // null = unlimited
  status: 'active' | 'completed'
  createdAt: string   // ISO UTC
  completedAt: string | null
}

export interface ScoreGameDetail extends ScoreGame {
  players: ScorePlayer[]
  scores: ScoreRoundScore[]
}

export interface CreateScoreGameInput {
  userId: number
  name: string
  targetRounds: number | null
  players: { userId?: number | null; name: string }[]
}

export interface IScoreGameRepository {
  /** Remembered game names for the setup picker, sorted alphabetically. */
  listGameNames(): string[]
  /** Add a name to the remembered list; case-insensitive no-op if present. */
  rememberGameName(name: string): void
  /** Create a game (and remember its name); returns the full detail. */
  createGame(input: CreateScoreGameInput): ScoreGameDetail
  /** Full game for the given owner, or null if missing / not owned. */
  getGame(id: number, userId: number): ScoreGameDetail | null
  /** The owner's games — active first, then completed newest-first. */
  listGames(userId: number): ScoreGameDetail[]
  /** Replace all scores for a round; returns updated detail, or null if not owned. */
  upsertRound(gameId: number, userId: number, roundNumber: number, scores: { playerId: number; value: number }[]): ScoreGameDetail | null
  /** Delete a round's scores; returns updated detail, or null if not owned. */
  deleteRound(gameId: number, userId: number, roundNumber: number): ScoreGameDetail | null
  /** Mark a game completed and stamp completed_at; null if not owned. */
  completeGame(gameId: number, userId: number): ScoreGameDetail | null
  /** Delete a game and all its players/round scores; false if not owned. */
  deleteGame(gameId: number, userId: number): boolean
}

// Per-game unit-definition scenarios (dungeon-tactics live tuning)

export interface GameScenario {
  id: string
  name: string
  isDefault: boolean
}

export interface IGameScenarioRepository {
  /** All scenarios for a game, default first then by creation order. */
  list(gameSlug: string): GameScenario[]
  /**
   * Create a named scenario whose defs are copied from `copyFromScenarioId`
   * (defaults to the current default scenario). The new scenario is NOT made
   * default. Returns the created scenario.
   */
  create(gameSlug: string, name: string, copyFromScenarioId?: string): GameScenario
  getDefault(gameSlug: string): GameScenario | null
  /**
   * Mark `scenarioId` as the default, clearing the prior default in one
   * transaction so exactly one remains. Returns the scenario, or null if it
   * does not exist.
   */
  setDefault(gameSlug: string, scenarioId: string): GameScenario | null
  exists(gameSlug: string, scenarioId: string): boolean
}

export interface IGameUnitDefRepository {
  /** Every archetype's def for a scenario, keyed by archetype. */
  getAll(gameSlug: string, scenarioId: string): Record<string, unknown>
  get(gameSlug: string, scenarioId: string, archetype: string): unknown | null
  /** Upsert one archetype's def (refreshing updated_at), leaving others intact. */
  upsert(gameSlug: string, scenarioId: string, archetype: string, def: unknown): void
  /**
   * When the game has no scenarios, create a `default` scenario (is_default = 1)
   * and seed its archetype rows from the bundled defaults. Never overwrites an
   * existing scenario.
   */
  seedDefaultIfEmpty(gameSlug: string, defaults: Record<string, unknown>): void
}

// Dungeon-tactics serialized board content (Region → Map → Encounter). The
// payloads are the validated def_json blobs; the repo returns them already
// parsed. Concrete shapes (Region / GameMap / Encounter) live in the server
// content schema module; the repo treats them opaquely as `unknown`.

export interface ContentRegion {
  id: string
  name: string
  theme: string
  order: number
  terrainTypes: string[]
}

export interface IGameContentRepository {
  /** All regions, ordered by sort_order then id. */
  listRegions(): unknown[]
  /** A region plus its ordered maps, or null if the region is unknown. */
  getRegionWithMaps(regionId: string): { region: unknown; maps: unknown[] } | null
  /** A map plus its ordered encounters, or null if the map is unknown. */
  getMapWithEncounters(mapId: string): { map: unknown; encounters: unknown[] } | null
  /**
   * The default play tree: the first region (lowest sort_order), its first map,
   * and that map's first encounter. Null when the store is empty.
   */
  getDefault(): { region: unknown; map: unknown; encounter: unknown } | null
  /**
   * Seed one Region/Map/Encounter from the bundled content when the store is
   * empty. Validates each entity through the Zod schemas before persisting and
   * never overwrites existing content.
   */
  seedDefaultIfEmpty(content: { region: unknown; map: unknown; encounter: unknown }): void
  /**
   * Create a map in `regionId`. Validates the body against the region's terrain
   * enum, assigns the next `sort_order` and a stable de-duplicated `map_id`, and
   * returns the stored map. Throws `ContentError('not-found')` when the region is
   * unknown and `ContentError('validation')` when the body fails schema/terrain
   * checks; nothing is persisted on failure.
   */
  createMap(regionId: string, map: unknown): unknown
  /**
   * Replace an existing map's authored content wholesale (size/terrain/objects/
   * spawn zones + name/order) from the validated body, keeping its id and region.
   * Throws `ContentError('not-found')` when the map is unknown and
   * `ContentError('validation')` on schema/terrain failure.
   */
  updateMap(mapId: string, map: unknown): unknown
  /**
   * Delete a map and cascade to its encounters. Throws `ContentError('not-found')`
   * when the map is unknown and `ContentError('conflict')` when it is the last
   * remaining map in its region (so `getDefault()` never returns null).
   */
  deleteMap(mapId: string): void
}

// Orbital Dodger tuning configs — named tuning snapshots shared by all players.
// `tuning` is an opaque key → value map; the client owns the Tuning schema and
// layers these values over its shipped defaults.

export type OrbitalTuningValues = Record<string, number | boolean | string>

export interface OrbitalConfig {
  id: number
  name: string
  isDefault: boolean
  tuning: OrbitalTuningValues
  updatedAt: string
}

/** Why a config write was refused. */
export type OrbitalConfigError = 'not-found' | 'name-taken' | 'is-default'

export type OrbitalConfigResult =
  | { ok: true; config: OrbitalConfig }
  | { ok: false; error: OrbitalConfigError }

export interface IOrbitalConfigRepository {
  /** Every config, the Default first, then by creation order. */
  list(): OrbitalConfig[]
  get(id: number): OrbitalConfig | null
  create(name: string, tuning: OrbitalTuningValues, userId: number | null): OrbitalConfigResult
  /** Rename and/or replace the tuning. Renaming the Default is refused. */
  update(
    id: number,
    changes: { name?: string; tuning?: OrbitalTuningValues },
    userId: number | null,
  ): OrbitalConfigResult
  /** Delete a config. Deleting the Default is refused. */
  delete(id: number): { ok: true } | { ok: false; error: Exclude<OrbitalConfigError, 'name-taken'> }
}

// Orbital Dodger saved levels — named geometry shared by all players. Unlike
// configs the layout is validated by the route before it reaches the repo, since
// geometry has no safe fallback (see routes/orbitalLevels.ts).

export type OrbitalLevelStart =
  | { kind: 'point'; x: number; y: number }
  | { kind: 'orbit'; planet: number; angleDeg: number; dir: 1 | -1 }

export interface OrbitalLevelLayout {
  v: 1
  start: OrbitalLevelStart
  planets: { x: number; y: number; r: number; color: number; ringHeight?: number }[]
  stars: { x: number; y: number }[]
}

export interface OrbitalLevel {
  id: number
  name: string
  layout: OrbitalLevelLayout
  updatedAt: string
}

/** Why a level write was refused. */
export type OrbitalLevelError = 'not-found' | 'name-taken'

export type OrbitalLevelResult =
  | { ok: true; level: OrbitalLevel }
  | { ok: false; error: OrbitalLevelError }

export interface IOrbitalLevelRepository {
  /** Every level, by creation order. */
  list(): OrbitalLevel[]
  get(id: number): OrbitalLevel | null
  create(name: string, layout: OrbitalLevelLayout, userId: number | null): OrbitalLevelResult
  /** Rename and/or replace the layout. */
  update(
    id: number,
    changes: { name?: string; layout?: OrbitalLevelLayout },
    userId: number | null,
  ): OrbitalLevelResult
  delete(id: number): { ok: true } | { ok: false; error: 'not-found' }
}

// Christmas gift puzzle (openspec/specs/xmas-gifts). IDs are lowercase here;
// callers may pass any case.

export type { XmasStatus }

export const XMAS_SIZES = ['S', 'M', 'L'] as const
export type XmasSize = (typeof XMAS_SIZES)[number]

export interface XmasTag {
  publicId: string
  /** On a gift, or a place tag. */
  assigned: boolean
  /** A place tag: on a clue, not a gift. */
  place: boolean
  /** An item of a finale game: not free, whether or not it is on a gift. */
  game: boolean
  /** Its URL is on a physical tag. */
  written: boolean
  /** "Not using": a blank tag, or a retired present's tag, kept so its ID is never issued again. */
  retired: boolean
}

export interface XmasScan {
  userId: number
  userName: string
  scannedAt: string
}

/** The admin's view of a gift. Never send this to a player. */
export interface XmasGift {
  id: number
  /** Null while the gift has no tag. */
  publicId: string | null
  boxId: string
  recipient: string | null
  note: string | null
  paper: string | null
  status: XmasStatus
  /** Free text, the admin's own comments. */
  notes: string | null
  createdAt: string
  /** Hidden from players until un-retired. */
  retired: boolean
  /** IDs of the other gifts to open with this one: the rest of its set. */
  openWith: number[]
  size: XmasSize | null
  /** The gift to be opened before this one. */
  openAfter: number | null
  openedAt: string | null
  openedBy: number | null
  openedByName: string | null
  /** When the admin unlocked it for its recipient; null while locked. */
  unlockedAt: string | null
  scans: XmasScan[]
}

/** What a player's scan answers: no IDs, recipient, note, notes, status or paper. */
export interface XmasScannedGift {
  firstScannedAt: string
  lastScannedAt: string
}

/** A gift on a player's My gifts list: its wrapping paper, and nothing else about it. */
export interface XmasMyGift extends XmasScannedGift {
  /** Opens the gift again. The ID of the player's first scan of it, not of the gift. */
  ref: number
  paper: string | null
  opened: boolean
}

export interface XmasGiftChanges {
  recipient?: string | null
  note?: string | null
  paper?: string | null
  status?: XmasStatus
  notes?: string | null
  /** Replaces the other gifts in this gift's set; see updateGift. */
  openWith?: number[]
  size?: XmasSize | null
  openAfter?: number | null
  /** Lower case, already checked with idHolder. Left out: unchanged. */
  boxId?: string
}

/** One gift to import; a gift made this way has no tag. */
export interface XmasGiftImport {
  note: string
  recipient: string | null
  status: XmasStatus
  notes: string | null
}

export type XmasIdHolder = 'a gift tag' | 'a clue tag' | 'a box ID'

export type XmasCreateGiftResult =
  | { ok: true; gift: XmasGift }
  | { ok: false; error: 'unknown-tag' | 'tag-assigned' | 'tag-retired' }

export type XmasRetireResult = { ok: true } | { ok: false; error: 'unknown-tag' | 'tag-assigned' }

/** What happens to the tag a gift had when it gets another. */
export type XmasOldTag = 'retire' | 'free'

export interface XmasArmed {
  giftId: number
  oldTag: XmasOldTag
  expiresAt: string
}

export type XmasLinkResult =
  | { ok: true; gift: XmasGift }
  | { ok: false; error: 'unknown-gift' | 'gift-retired' | 'unknown-tag' | 'tag-retired' | 'tag-assigned' }

export interface XmasPlayer {
  name: string
  userId: number
}

export interface XmasWord {
  id: number
  /** Eastern YYYY-MM-DD on which the puzzle opens. */
  date: string
  /** Lowercase. Never send to a player. */
  word: string
  /** The message, clue or code a solve unlocks. */
  unlock: string | null
  rudyLies: boolean
  /** The family has moved past its clue; set only by the admin. */
  used: boolean
}

export type XmasGrantKind = 'puzzle' | 'clue'

export interface XmasGuess {
  wordId: number
  userId: number
  guess: string
  createdAt: string
}

export interface XmasWordMark {
  wordId: number
  userId: number
  kind: XmasGrantKind
}

/** An unlock the admin gave. */
export interface XmasWordGrant extends XmasWordMark {
  /** Null for one given before this was recorded. */
  grantedAt: string | null
}

export interface XmasVisit {
  userId: number
  opened: boolean
  createdAt: string
}

export interface IXmasWordRepository {
  /** In date order. */
  listWords(): XmasWord[]
  getWord(date: string): XmasWord | null
  /** Create or update the word for a date. False when it would change a word already guessed at. */
  saveWord(word: Omit<XmasWord, 'id' | 'used'>): boolean
  /** False when there is no such word. */
  setUsed(id: number, used: boolean): boolean
  /** With its guesses and unlocks. */
  deleteWord(date: string): boolean
  listCustomWords(): string[]
  setCustomWords(words: string[]): void
  /** Oldest first, without retry markers. */
  listGuesses(): XmasGuess[]
  addGuess(wordId: number, userId: number, guess: string): void
  /** How often the player started over after a failed try. A retry is stored as an empty guess. */
  countRetries(wordId: number, userId: number): number
  addRetry(wordId: number, userId: number): void
  listGrants(): XmasWordGrant[]
  grant(wordId: number, userIds: number[], kind: XmasGrantKind): void
  listSeen(userId: number): XmasWordMark[]
  markSeen(wordId: number, userId: number, kind: XmasGrantKind): void
  addVisit(userId: number, opened: boolean): void
  listVisits(): XmasVisit[]
}

export interface XmasConnGroup {
  name: string
  words: string[]
}

/** The admin's view: never send the groups to a player. */
export interface XmasConnPuzzle {
  id: number
  /** Eastern YYYY-MM-DD from which it is open. */
  releaseDate: string
  /** Also waits until enough presents are found. */
  needsStart: boolean
  unlock: string | null
  /** Wait after the fourth mistake before another try. */
  retryMinutes: number
  /** Easiest first. */
  groups: XmasConnGroup[]
  /** The word whose tile is broken: never sent to a player until its group is found. */
  brokenWord: string | null
  /** The family has moved past its clue; set only by the admin. */
  used: boolean
}

export interface XmasConnGuess {
  puzzleId: number
  userId: number
  /** Null marks a retry: the board starts over. */
  words: string[] | null
  /** The group it matched; null when wrong. */
  level: number | null
  createdAt: string
}

export interface XmasConnMark {
  puzzleId: number
  userId: number
  kind: XmasGrantKind
}

export interface XmasConnGrant extends XmasConnMark {
  grantedAt: string | null
}

export interface IXmasConnectionsRepository {
  /** In release order. */
  listPuzzles(): XmasConnPuzzle[]
  getPuzzle(id: number): XmasConnPuzzle | null
  /** Create (id null) or replace. False when it would change groups already guessed at. */
  savePuzzle(id: number | null, puzzle: Omit<XmasConnPuzzle, 'id' | 'used'>): boolean
  /** False when there is no such puzzle. */
  setUsed(id: number, used: boolean): boolean
  /** With its guesses and unlocks. */
  deletePuzzle(id: number): boolean
  /** Oldest first. */
  listGuesses(): XmasConnGuess[]
  addGuess(puzzleId: number, userId: number, words: string[] | null, level: number | null): void
  listGrants(): XmasConnGrant[]
  grant(puzzleId: number, userIds: number[], kind: XmasGrantKind): void
  listSeen(userId: number): XmasConnMark[]
  markSeen(puzzleId: number, userId: number, kind: XmasGrantKind): void
}

export type XmasClueKind = 'gift' | 'place' | 'step' | 'timed'

/** Something that can be unlocked. The admin's view: never send to a player as it is. */
export interface XmasClue {
  id: number
  kind: XmasClueKind
  /** The admin's own name for it. */
  label: string
  /** Shown once unlocked, to anyone with no text of their own. */
  text: string | null
  /** The question of a typed step. */
  prompt: string | null
  /** A step's right answers, one per line; read them with stepAnswers. */
  answer: string | null
  /** Eastern 'YYYY-MM-DDTHH:mm' before which only the admin can unlock it. */
  releaseAt: string | null
  /** Waits until enough presents are found. */
  needsStart: boolean
  /** Another clue the player must have unlocked first. */
  requiresId: number | null
  /** Of a clue gift. */
  giftId: number | null
  /** Of a place tag. */
  publicId: string | null
  /** The box that may be opened once this is unlocked. */
  opensGiftId: number | null
  /** Per-player texts. */
  texts: { userId: number; text: string }[]
  /** The family has moved past it; set only by the admin. */
  used: boolean
  /**
   * A typed step or present's clue closed to a player until they have solved
   * this story puzzle; a present's clue with `everyone`, until every player has.
   */
  opensAfter: (XmasTagRequirement & { everyone?: boolean }) | null
  /** That puzzle was deleted: the step stays closed until the admin next sets it. */
  opensAfterLost: boolean
  /** Steps: Eastern 'YYYY-MM-DDTHH:mm' from which answers are taken; null is at once. */
  answerFrom: string | null
}

export type XmasClueInput = Omit<XmasClue, 'id' | 'used' | 'opensAfter' | 'opensAfterLost' | 'answerFrom'> &
  Partial<Pick<XmasClue, 'opensAfter' | 'opensAfterLost' | 'answerFrom'>>

export type XmasFindSource = 'scan' | 'answer' | 'admin'

export interface XmasFind {
  clueId: number
  userId: number
  source: XmasFindSource
  createdAt: string
}

export interface XmasAttempt {
  clueId: number
  userId: number
  answer: string
  createdAt: string
}

export type XmasSeenState = 'answer' | 'unlocked'

export interface XmasGameSettings {
  /** Share of presents found at which the puzzle starts. */
  startPercent: number
  /** Eastern date from which a solve is shared with the whole family. */
  shareFrom: string
  shareDelayMinutes: number
}

/** A present that is not retired. */
export interface XmasPresent {
  giftId: number
  paper: string | null
  failsafe: boolean
  /** Only these are counted for players. */
  underTree: boolean
  /** An opened present counts as registered by every family member. */
  opened: boolean
  /** Oldest first. */
  scans: { userId: number; scannedAt: string }[]
}

export interface IXmasGameRepository {
  getSettings(): XmasGameSettings
  /** Also forgets that the puzzle had started. */
  saveSettings(settings: XmasGameSettings): void
  /** Once started the puzzle stays started, though more presents are tagged later. */
  isStarted(): boolean
  markStarted(): void
  listClues(): XmasClue[]
  getClue(id: number): XmasClue | null
  /** Create (id null) or replace a clue. False when its gift or tag is on another clue. */
  saveClue(id: number | null, clue: XmasClueInput): number | false
  /** False when there is no such clue. */
  setUsed(id: number, used: boolean): boolean
  deleteClue(id: number): boolean
  /** Oldest first. */
  listFinds(): XmasFind[]
  addFinds(clueId: number, userIds: number[], source: XmasFindSource): void
  listAttempts(): XmasAttempt[]
  addAttempt(clueId: number, userId: number, answer: string): void
  listSeen(userId: number): { clueId: number; state: XmasSeenState }[]
  markSeen(userId: number, marks: { clueId: number; state: XmasSeenState }[]): void
  listPresents(): XmasPresent[]
  addFailsafe(giftId: number): void
}

export interface XmasImportSplit {
  added: XmasGiftImport[]
  skipped: XmasGiftImport[]
}

/** The kinds of play history a development reset can clear (openspec/specs/xmas-gifts). */
/** 'found': a tag of an ordered puzzle was opened. There 'right' is the order solved. */
export type XmasTagOutcome = 'early' | 'right' | 'wrong' | 'found'

export interface XmasPuzzleTagInput {
  publicId: string
  /** The admin's private name for it. */
  label: string
  /** What players call it when putting an ordered puzzle in order; '' otherwise. */
  name: string
  /** Where a player reads the clue came from; '' for the plain words. */
  from: string
  correct: boolean
  message: string
  used: boolean
}

/** A puzzle a tag puzzle waits for. A Snowflake's ID is its date as YYYYMMDD. */
export interface XmasTagRequirement {
  type: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag' | 'mystery'
  id: number
}

export interface XmasTagPuzzleInput {
  opensAfter: XmasTagRequirement | null
  /** The required puzzle was deleted; stays until the admin next sets it. */
  opensAfterLost: boolean
  name: string
  /** Eastern 'YYYY-MM-DDTHH:mm'. */
  launchAt: string
  tooEarly: string | null
  /** Players open every tag, then put them in order: the order of `tags` here. */
  ordered: boolean
  tags: XmasPuzzleTagInput[]
}

export interface XmasPuzzleTag extends XmasPuzzleTagInput {
  id: number
}

export interface XmasTagPuzzle extends Omit<XmasTagPuzzleInput, 'tags'> {
  id: number
  tags: XmasPuzzleTag[]
}

export interface XmasClueTag {
  publicId: string
  written: boolean
}

export interface XmasTagOpen {
  publicId: string
  userId: number
  userName: string
  outcome: XmasTagOutcome
  openedAt: string
}

/** Clue tags (`/c/<id>`) and tag puzzles. IDs are stored lowercase. */
export interface IXmasTagRepository {
  listTags(): XmasClueTag[]
  getTag(publicId: string): XmasClueTag | null
  /** False when there is no such clue tag. */
  markWritten(publicId: string): boolean
  listPuzzles(): XmasTagPuzzle[]
  /**
   * Create (null id) or replace a puzzle and its whole set of tags, whose IDs
   * must be clue tags on no other puzzle. A tag left out loses its open log.
   * Returns the puzzle's ID.
   */
  savePuzzle(id: number | null, puzzle: XmasTagPuzzleInput): number
  deletePuzzle(id: number): boolean
  listOpens(): XmasTagOpen[]
  recordOpen(publicId: string, userId: number, outcome: XmasTagOutcome): void
  /** A player's submitted orders for an ordered puzzle, oldest first. */
  listOrderTries(puzzleId: number, userId: number): { tried: string; triedAt: string }[]
  addOrderTry(puzzleId: number, userId: number, tried: string): void
  /** The puzzle-tag IDs this player has read in their clue list. */
  listSeen(userId: number): number[]
  markSeen(tagId: number, userId: number): void
}

/** A clue, as the clue list names it (a Snowflake's ID is its date as YYYYMMDD). */
export interface XmasClueRef {
  source: 'word' | 'connections' | 'snowflake' | 'hunt' | 'tag'
  id: number
}

/** What solves a story puzzle. `id`: the tag puzzle, or the hunt step. */
export type XmasSolution = { type: 'scan' } | { type: 'admin' } | { type: 'tag'; id: number } | { type: 'step'; id: number }

/** When a story puzzle shows as unlocked; nothing set is never. Display only. */
export interface XmasOpening {
  always: boolean
  /** Eastern YYYY-MM-DDTHH:mm. */
  at: string | null
  /** An earlier story puzzle the player must have solved. */
  after: number | null
}

export interface XmasMysteryInput {
  /** Players see it once they have solved it. */
  name: string
  /** For the admin only. */
  note: string
  solution: XmasSolution
  clues: XmasClueRef[]
  opening: XmasOpening
}

/** A story puzzle. Called a mystery in code: "puzzle" there means a daily game. */
export interface XmasMystery extends XmasMysteryInput {
  id: number
}

export interface XmasMysterySolve {
  mysteryId: number
  userId: number
  solvedAt: string
  how: XmasSolution['type']
}

export interface IXmasMysteryRepository {
  list(): XmasMystery[]
  /** A changed solution drops the solves it made, not the admin's marks. */
  save(id: number | null, input: XmasMysteryInput): number
  delete(id: number): void
  listSolves(): XmasMysterySolve[]
  /** Records, with its real time, every family solve there is and none yet for. */
  sync(): void
  /** The admin's own mark; a player who has a solve keeps it. */
  mark(id: number, userIds: number[], at: string): void
  unmark(id: number, userIds: number[]): void
}

export const XMAS_RESET_KINDS = ['scans', 'words', 'connections', 'snowflakes', 'clues', 'unlocks', 'visits', 'opened'] as const
export type XmasResetKind = (typeof XMAS_RESET_KINDS)[number]

export interface XmasReset {
  /** One user's history, or (null) everyone's. */
  userId: number | null
  kinds: XmasResetKind[]
  /** Only the history of one gift, word, grid or clue, by row ID. */
  item: { type: 'gift' | 'word' | 'grid' | 'clue'; id: number } | null
}

export interface IXmasCalendarRepository {
  /** The calendar's first day, YYYY-MM-DD; the default until saved. */
  getStart(): string
  saveStart(date: string): void
}

export interface XmasTerminal {
  id: number
  /** ISO 8601 UTC. */
  connectedAt: string
  /** When it last asked for the board, to about a minute (ISO 8601 UTC); null if never. */
  lastSeenAt: string | null
}

/** The GIFTNET Terminals' passes, one each; only hashes are stored. */
export interface IXmasTerminalRepository {
  /** Adds a Terminal, and removes any not seen for 90 days. */
  add(hash: string): void
  /** Whether this is a Terminal's pass; if so, notes that it was seen. */
  seen(hash: string): boolean
  /** Oldest connection first. */
  list(): XmasTerminal[]
  disconnect(id: number): void
  disconnectAll(): void
}

export const XMAS_GAME_KINDS = ['message', 'roll-call', 'quiz', 'how-well', 'scan-order', 'scan-together', 'first-scan', 'puzzle'] as const
export type XmasGameKind = (typeof XMAS_GAME_KINDS)[number]

/** A game with no run has not been played. */
export type XmasFinaleStatus = 'not-played' | 'running' | 'solved' | 'ended-early' | 'skipped'

/** How far one finale game has got. ISO 8601 UTC times, null for a game skipped unplayed. */
export interface XmasFinaleRun {
  status: Exclude<XmasFinaleStatus, 'not-played'>
  step: number
  /** When the step stops taking answers; null when it is not timed. */
  stepEndsAt: string | null
  startedAt: string | null
  finishedAt: string | null
}

export interface XmasFinaleGameFields {
  title: string
  text: string
  /** Checked against the kind's schema (utils/xmasGameKinds) before it is saved. */
  settings: Record<string, unknown>
  /** Finishing the game turns on the restore switch. */
  restoreSystem: boolean
  /** False for a game that is just for fun: no part of the restore progress. */
  counts: boolean
}

export interface XmasFinaleGame extends XmasFinaleGameFields {
  id: number
  kind: XmasGameKind
  /** Null until played or skipped. */
  run: XmasFinaleRun | null
}

/** What one player did at one step of a game's run. */
export interface XmasFinaleAction {
  step: number
  userId: number
  value: string
  /** When it happened, ISO 8601 UTC. */
  at: string
}

/** The finale: its switch, its games in order and their runs. */
export interface IXmasFinaleRepository {
  /** Whether this tag (gift or clue) is an item of any game. */
  usesTag(publicId: string): boolean
  isOn(): boolean
  /** Turning it off also returns to the status board; runs are kept. */
  setOn(on: boolean): void
  /** The game the TV shows, or null for the status board. */
  currentGameId(): number | null
  setCurrent(gameId: number | null): void
  /** Whether the human asked for the status board since the last game was put up. */
  boardShown(): boolean
  showBoard(): void
  /** One per player and step: a repeat changes nothing. */
  addAction(gameId: number, step: number, userId: number, value: string): void
  listActions(gameId: number): XmasFinaleAction[]
  listGames(): XmasFinaleGame[]
  getGame(id: number): XmasFinaleGame | null
  /** Adds at the end of the list. */
  createGame(kind: XmasGameKind, fields: XmasFinaleGameFields): XmasFinaleGame
  updateGame(id: number, fields: XmasFinaleGameFields): void
  deleteGame(id: number): void
  /** `ids` is every game, in the new order. */
  reorder(ids: number[]): void
  /** A fresh run at step 0, replacing any earlier one. */
  startRun(gameId: number, stepEndsAt: string | null): void
  setStep(gameId: number, step: number, stepEndsAt: string | null): void
  /** Closes a started run. */
  endRun(gameId: number, status: 'solved' | 'ended-early'): void
  /** For a game not yet played; one already skipped stays so. */
  skip(gameId: number): void
  /** Back to not played; other runs are left alone. */
  unskip(gameId: number): void
  /** Forget every run and show the status board; the games stay. */
  /** The most the restore progress has shown since the last clearRuns. */
  /** The Remote's last word on the TV's picture; forgotten when the screen moves on. */
  pictureChoice(): PictureChoice | null
  /** The repair animations skipped from the Remote, and when: `gameId:symbol`. */
  repairCuts(): Record<string, string>
  setRepairCuts(cuts: Record<string, string>): void
  choosePicture(choice: PictureChoice | null): void
  /** The test mode's last run. Forgotten along with the picture choice: `choosePicture(null)`. */
  tvHold(): TvHold | null
  setTvHold(hold: TvHold | null): void
  testRun(): TestRun | null
  setTestRun(run: TestRun | null): void
  /** The runs whose story puzzle has been marked (xmasFinalePresents). */
  markedRuns(): string[]
  setMarkedRuns(runs: string[]): void
  restoredByFinale(): boolean
  setRestoredByFinale(on: boolean): void
  restoreHigh(): number
  setRestoreHigh(percent: number): void
  clearRuns(): void
}

export interface XmasDevToday {
  /** The xmas date (YYYY-MM-DD). */
  date: string
  /** The Eastern time of day it was set to ('HH:mm'), or null for the real time of day. */
  time: string | null
  /** With a time: the fake clock minus the real one, so that it runs on. Null without. */
  offsetMs: number | null
}

export interface IXmasDevTodayRepository {
  /** The stored fake today, or null. */
  get(): XmasDevToday | null
  /** Null returns to the real date. */
  save(value: XmasDevToday | null): void
}

export interface IXmasRepository {
  readonly mysteries: IXmasMysteryRepository
  /** The development-only fake today. */
  readonly devToday: IXmasDevTodayRepository
  /** Delete play history, never content, all or nothing; returns the rows removed per kind asked for. */
  resetHistory(reset: XmasReset): Partial<Record<XmasResetKind, number>>
  /** The game engine: shared progress and clues. */
  /** Rudy's taunts: the loaded ones, else the built-in lines. */
  getTaunts(): XmasTaunts
  saveTaunts(taunts: XmasTaunts): void
  readonly game: IXmasGameRepository
  /** The Connections mini game. */
  readonly connections: IXmasConnectionsRepository
  readonly snowflakes: IXmasSnowflakeRepository
  readonly hints: IXmasHintRepository
  /** The daily Word Guess and visit tracking. */
  readonly words: IXmasWordRepository
  /** The advent calendar's setting. */
  readonly calendar: IXmasCalendarRepository
  readonly terminal: IXmasTerminalRepository
  /** Clue tags and tag puzzles. */
  readonly tags: IXmasTagRepository
  /** New clue tag IDs, distinct from every gift tag ID, box ID and clue tag ID. */
  createClueTag(): string
  /**
   * Gift or clue tags with IDs the admin chose (lower case). All or none: the
   * result names each one that can't be made, and is empty when all were.
   */
  createChosenTags(kind: 'gift' | 'clue', ids: string[]): { id: string; heldBy: string }[]
  /** What already has exactly this ID, ignoring case; `exceptGiftId`'s own box ID is left out. */
  idHolder(id: string, exceptGiftId?: number): XmasIdHolder | null
  /** Every tag and box ID that differs from `id` only by look-alikes; `exceptGiftId`'s box ID is left out. */
  similarIds(id: string, exceptGiftId?: number): { id: string; what: XmasIdHolder }[]
  /** The next clue tag to write: the oldest unwritten, or a new one. */
  nextUnwrittenClueTag(): string
  readonly finale: IXmasFinaleRepository
  /** The broken-system page settings; defaults until saved. */
  getSystemSettings(): XmasSystemSettings
  saveSystemSettings(settings: XmasSystemSettings): void
  /** The turn order of present opening, by name; empty until set. */
  getTurnOrder(): string[]
  saveTurnOrder(names: string[]): void
  /** The round of turns now on, null when there is none. */
  getTurnRound(): TurnRound | null
  saveTurnRound(round: TurnRound | null): void
  /** Mint `count` new public IDs. */
  createTags(count: number): string[]
  /** Every public ID, in creation order. */
  listTags(): XmasTag[]
  getTag(publicId: string): XmasTag | null
  /** Remove a tag with its gift and the gift's scans; the ID is not reserved. False when unknown. */
  deleteTag(publicId: string): boolean
  /** Remove every tag that was never written, has no gift and is not retired; returns how many. */
  deleteBlankTags(): number
  /** The oldest unwritten tag that is free to use, minting one when there is none. */
  nextUnwrittenTag(): string
  /** Record that a tag has been written. A retired tag is left alone. False when unknown. */
  markWritten(publicId: string): boolean
  /**
   * Put a tag on a gift, replacing any it had; scans stay with the gift. Clears the armed record.
   */
  linkTag(giftId: number, publicId: string, oldTag: XmasOldTag): XmasLinkResult
  /** Record that the next tag scanned is for this gift, replacing any earlier record. */
  arm(giftId: number, oldTag: XmasOldTag): XmasArmed
  /** Null when nothing is armed or the record is older than 30 seconds. */
  getArmed(): XmasArmed | null
  disarm(): void
  /**
   * Mark a tag as not in use, taking it off its gift if it has one (the gift is kept),
   * or (false) put a blank one back.
   */
  setRetired(publicId: string, retired: boolean): XmasRetireResult
  /**
   * A new gift with the given or a freshly generated box ID, on an unassigned tag or (null) with no tag.
   * Status defaults to 'wrapped' for a tagged gift and 'not_purchased' otherwise.
   */
  createGift(
    publicId: string | null,
    recipient: string | null,
    note: string | null,
    paper?: string | null,
    /** `boxId`: lower case, already checked with idHolder; left out, one is generated. */
    extra?: { status?: XmasStatus; notes?: string | null; size?: XmasSize | null; openAfter?: number | null; boxId?: string }
  ): XmasCreateGiftResult
  /** Whether making `openAfter` come before gift `id` would loop back to `id`. */
  openAfterLoops(id: number, openAfter: number): boolean
  /** Marks gifts opened now by this user; one already opened keeps its mark. */
  /** `at` is the site's clock unless given. */
  markOpened(ids: number[], userId: number, at?: string): void
  /** Clears opened at and by; null when there is no such gift. */
  clearOpened(id: number): XmasGift | null
  /** Which entries are new, and which duplicate a gift (or an earlier entry) by name and recipient. */
  splitImport(gifts: XmasGiftImport[]): XmasImportSplit
  /** Create untagged gifts, all or none, in order. */
  importGifts(gifts: XmasGiftImport[]): XmasGift[]
  getGift(id: number): XmasGift | null
  /** Remove a gift with its scans, and its tag if it has one. */
  deleteGift(id: number): boolean
  updateGift(id: number, changes: XmasGiftChanges): XmasGift | null
  /** Retire a present (and its tag, if it has one), or (false) put it back; the gift and scans are kept. */
  setGiftRetired(id: number, retired: boolean): XmasGift | null
  /** Distinct papers on gifts, ignoring case, sorted. */
  listPapers(): string[]
  listGifts(): XmasGift[]
  getGiftByPublicId(publicId: string): XmasGift | null
  getGiftByBoxId(boxId: string): XmasGift | null
  /** By the tag's public ID, or (`by` 'box') the box ID. Null when no gift has it, or it is retired. */
  recordScan(id: string, userId: number, by?: 'tag' | 'box'): XmasScannedGift | null
  /** Members of the group named "Branams" (or "Branam", any case) except user 1, by name; null when there is no such group. */
  listFamily(): XmasPlayer[] | null
  /**
   * Easier mode: the admin's per-player "make the game easier" setting. General:
   * every game that would shuffle on its own, or otherwise make things harder,
   * asks this.
   */
  isEasier(userId: number): boolean
  setEasier(userId: number, easier: boolean): void

  /** Whether the admin lets this player type a code instead of using a phone. */
  canTypeCode(userId: number): boolean
  setTypeCode(userId: number, typeCode: boolean): void
  /** Names a gift can be for: the family, the admin (user 1) and the dogs. */
  listRecipients(): string[]
  /** Unlock a present for its recipient, keeping an earlier unlock's time, or lock it again. */
  setUnlocked(id: number, unlocked: boolean): XmasGift | null
  /** The user's scanned gifts that are not retired, most recently scanned first. */
  listScanned(userId: number): XmasMyGift[]
  /** The gift ID behind a `ref` on that user's list; null when it is not on it. For the server only. */
  findScanned(userId: number, ref: number): number | null
}

export interface XmasSnowflake {
  date: string
  /** The seven letters, lower case. */
  letters: string
  centre: string
  /** The bonus words, which solve it; may be none. */
  words: string[]
  /** Those of the bonus words that are clue words. */
  clues: string[]
  /** The score that solves a puzzle with no bonus words, else null. */
  goal: number | null
  /** The dictionary words these letters make. */
  accepted: string[]
  unlock: string | null
}

export interface XmasSnowflakeFind {
  date: string
  userId: number
  word: string
  createdAt: string
}

export interface XmasSnowflakePatternHint {
  date: string
  userId: number
  word: string
}

export interface XmasSnowflakeHint {
  date: string
  userId: number
}

export type XmasHintGame = 'words' | 'connections' | 'snowflakes'

export interface IXmasHintRepository {
  /** The ordered hint texts of one puzzle (empty when none). */
  list(game: XmasHintGame, key: string): string[]
  set(game: XmasHintGame, key: string, hints: string[]): void
  /** How many of the list this player has opened. */
  opened(game: XmasHintGame, key: string, userId: number): number
  /** Opens the next one, up to `total`; returns the new count. */
  openNext(game: XmasHintGame, key: string, userId: number, total: number): number
}

export interface IXmasSnowflakeRepository {
  listPuzzles(): XmasSnowflake[]
  getPuzzle(date: string): XmasSnowflake | null
  savePuzzle(puzzle: XmasSnowflake): void
  deletePuzzle(date: string): boolean
  listFinds(date: string): XmasSnowflakeFind[]
  addFind(date: string, userId: number, word: string): void
  listHints(date: string): XmasSnowflakeHint[]
  addHint(date: string, userId: number): void
  /** Pattern presses, in press order. */
  listPatternHints(date: string): XmasSnowflakePatternHint[]
  addPatternHint(date: string, userId: number, word: string): void
  listSeen(userId: number): XmasSnowflakeSeen[]
  markSeen(date: string, userId: number, kind: XmasGrantKind): void
}

export interface XmasSnowflakeSeen {
  date: string
  kind: XmasGrantKind
}
