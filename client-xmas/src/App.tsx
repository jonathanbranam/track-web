import { Fragment, lazy, Suspense, useContext, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, NavLink, Link, useLocation, useParams } from 'react-router-dom'
import { AuthProvider, AuthGuard, LoginPage, BetaPage, useAuth, UserChip } from '@repo/auth'
import DevTodayBanner from './DevTodayBanner'
import HomePage from './pages/HomePage'
import GiftPage from './pages/GiftPage'
import CluePage from './pages/CluePage'
import EnterCluePage from './pages/EnterCluePage'
import TagPuzzlesPage from './admin/TagPuzzlesPage'
import LoggedOutScan from './player/LoggedOutScan'
import FoundGiftPage from './player/FoundGiftPage'
import PresentPage from './player/PresentPage'
import TagsPage from './admin/TagsPage'
import GiftByIdPage from './admin/GiftByIdPage'
import NewGiftPage from './admin/NewGiftPage'
import WriteTagsPage from './admin/WriteTagsPage'
import { isAdmin } from './admin/logic'
import { rememberGiftPath } from './returnPath'
import ViewAsPicker from './admin/ViewAsPicker'
import SystemSettingsPage from './admin/SystemPage'
import SystemPreviewPage from './admin/SystemPreviewPage'
import WordListPage from './words/WordListPage'
import WordGamePage from './words/WordGamePage'
import NewBanner from './words/NewBanner'
import { recordVisit } from './words/api'
import PuzzlesPage from './admin/PuzzlesPage'
import ActivityPage from './admin/ActivityPage'
import CluesPage from './admin/CluesPage'
import AnswersPage from './admin/AnswersPage'
import GamePage from './game/GamePage'
import OrderPage from './order/OrderPage'
import SolvedPuzzlePage from './game/SolvedPuzzlePage'
import MysteriesPage from './admin/MysteriesPage'
import LeaderboardPage from './game/LeaderboardPage'
import ConnListPage from './connections/ConnListPage'
import ConnGamePage from './connections/ConnGamePage'
import SnowflakeListPage from './snowflake/SnowflakeListPage'
import SnowflakePage from './snowflake/SnowflakePage'
import SnowAdminPage from './admin/SnowflakesPage'
import DayPage from './calendar/DayPage'
import DecoderPage from './decoder/DecoderPage'
import ConnAdminPage from './admin/ConnectionsPage'
import OpeningPage from './admin/OpeningPage'
import { useLive, usePhase } from './player/usePhase'
import { usePolled } from './player/poll'
import { getPhase } from './player/api'
import { useTheme } from './theme'
import TerminalPage from './terminal/TerminalPage'
import { useUpdate } from './update/useUpdate'
import UpdateBar from './update/UpdateBar'
import { busyPath } from './update/logic'
import { TakeoverContext, TakeoverMark, useTakeoverState } from './takeover/context'
import TakeoverScene from './takeover/TakeoverScene'
import { markSceneSeen, sceneAllowed, sceneSeen } from './takeover/logic'
import { loadViewAs, saveViewAs, type ViewAs } from './viewAs'

// The finale's screens are fetched only when wanted.
const RemotePage = lazy(() => import('./finale/RemotePage'))
const PlayPage = lazy(() => import('./finale/PlayPage'))
const FinaleBanner = lazy(() => import('./finale/FinaleBanner'))

const giftIcon = (
  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v9h16v-9M3 8h18v4H3V8Zm9 0v13M12 8C9 8 7 7 7 5.5S8 3 9.5 3C11 3 12 8 12 8Zm0 0c3 0 5-1 5-2.5S16 3 14.5 3C13 3 12 8 12 8Z" />
  </svg>
)

const navClass = ({ isActive }: { isActive: boolean }) => (isActive ? 'text-white underline' : 'text-gray-400')

// Game and clue screens. Players get them only while the games are on.
function Gated({ viewAs, children }: { viewAs?: number; children: React.ReactNode }) {
  const { userId } = useAuth()
  const live = useLive(viewAs)
  if (isAdmin(userId) && viewAs === undefined) return children
  if (live === undefined) return null
  return live ? children : <Navigate to="/" replace />
}

// Looks like any unknown address unless the server says the finale is on.
function Play() {
  const phase = usePhase()
  if (phase === undefined) return null
  return phase.finale ? (
    <Suspense fallback={null}>
      <PlayPage typeCode={phase.typeCode} />
    </Suspense>
  ) : (
    <Navigate to="/" replace />
  )
}

// Asked every few seconds, so a phone left open hears that the finale has begun.
function PlayBanner() {
  const { pathname } = useLocation()
  const { data } = usePolled(() => getPhase(), pathname, 10_000)
  return data?.finale && pathname !== '/play' ? (
    <Suspense fallback={null}>
      <FinaleBanner />
    </Suspense>
  ) : null
}

// Remounting the game is how a trial starts over.
function Trial({ children }: { children: (restart: () => void) => React.ReactElement }) {
  const { pathname } = useLocation()
  const [round, setRound] = useState(0)
  return <Fragment key={`${pathname}:${round}`}>{children(() => setRound((n) => n + 1))}</Fragment>
}

// The "new since last visit" banner: games and clues for players while they are
// on, and presents unlocked early for anyone, the admin too.
function Banner({ viewAs, player }: { viewAs?: number; player: boolean }) {
  const live = useLive(viewAs)
  return <NewBanner viewAs={viewAs} games={player && !!live} />
}

function BoxPresent({ viewAs }: { viewAs?: number }) {
  const { boxId = '' } = useParams()
  return <PresentPage presentKey={{ boxId }} viewAs={viewAs} />
}

interface PageProps {
  viewAs: ViewAs | null
  onViewAs: (viewAs: ViewAs | null) => void
  children: React.ReactNode
}

function Page({ viewAs, onViewAs, children }: PageProps) {
  const { userId } = useAuth()
  const takeover = useContext(TakeoverContext)

  return (
    <AuthGuard>
      <>
        <header className="flex flex-wrap items-center gap-y-2 px-4 py-3 border-b border-gray-700" style={{ paddingTop: 'max(0.75rem, var(--sat))' }}>
          <Link to="/" className="text-white font-semibold">Xmas</Link>
          {isAdmin(userId) && !viewAs && (
            <nav className="flex flex-wrap gap-x-3 gap-y-1 ml-4">
              <NavLink to="/" end className={navClass}>Gifts</NavLink>
              <NavLink to="/tags" className={navClass}>Tags</NavLink>
              <NavLink to="/write" className={navClass}>Write</NavLink>
              <NavLink to="/system" className={navClass}>System</NavLink>
              <NavLink to="/remote" className={navClass}>Remote</NavLink>
              <NavLink to="/opening" className={navClass}>Opening</NavLink>
              <NavLink to="/puzzles" className={navClass}>Puzzles</NavLink>
              <NavLink to="/story-puzzles" className={navClass}>Story puzzles</NavLink>
              <NavLink to="/clues" className={navClass}>Clues</NavLink>
              <NavLink to="/groups" className={navClass}>Connections</NavLink>
              <NavLink to="/snowflakes" className={navClass}>Snowflake</NavLink>
              <NavLink to="/tag-puzzles" className={navClass}>Tag puzzles</NavLink>
              <NavLink to="/activity" className={navClass}>Activity</NavLink>
              <NavLink to="/decoder" className={navClass}>Decoder</NavLink>
            </nav>
          )}
          {isAdmin(userId) && !viewAs && <ViewAsPicker onPick={onViewAs} />}
          {takeover && <TakeoverMark />}
        </header>
        {viewAs && (
          <div role="status" className="flex items-center justify-between gap-3 px-4 py-2 bg-amber-400 text-gray-900">
            <span className="text-sm">
              <strong>Viewing as {viewAs.name}.</strong> Scans are not recorded.
            </span>
            <button className="shrink-0 rounded-lg bg-gray-900 text-white text-sm px-3 py-2" onClick={() => onViewAs(null)}>
              Back to admin
            </button>
          </div>
        )}
        <DevTodayBanner />
        <div className="flex-1 min-h-0 overflow-auto">
          {userId !== null && !isAdmin(userId) && <PlayBanner />}
          {userId !== null && <Banner viewAs={viewAs?.userId} player={!isAdmin(userId) || !!viewAs} />}
          {children}
        </div>
      </>
    </AuthGuard>
  )
}

function AppShell() {
  const { userId, loading } = useAuth()
  const { pathname } = useLocation()
  const [entryPath] = useState(pathname)

  // Only for the URL the app was opened on: a later logout must not hand the
  // gift to whoever signs in next.
  const [storedViewAs, setStoredViewAs] = useState(() => loadViewAs())
  const viewAs = isAdmin(userId) ? storedViewAs : null
  const onViewAs = (next: ViewAs | null) => {
    saveViewAs(next)
    setStoredViewAs(next)
  }
  // Only the player screens are themed; the admin's keep the plain look. A trial
  // game is a player screen.
  const theme = useTheme()
  const themed = !isAdmin(userId) || viewAs !== null || pathname.endsWith('/try')
  // Rudy's takeover: players only (and View As), never the admin's own pages.
  const takeover = useTakeoverState(!!userId && (!isAdmin(userId) || viewAs !== null), viewAs?.userId)
  const shownTheme = takeover ? 'takeover' : theme
  useEffect(() => {
    if (themed) document.documentElement.dataset.theme = shownTheme
    else delete document.documentElement.dataset.theme
  }, [themed, shownTheme])
  // The scene: once for each player on this device.
  const [, setScenesSeen] = useState(0)
  const scene = takeover && userId && !isAdmin(userId) && sceneAllowed(pathname) && !sceneSeen(userId)
  // A new release or game day. The admin only ever gets the bar.
  const update = useUpdate({
    enabled: !loading,
    route: pathname,
    admin: isAdmin(userId),
    terminal: false,
    busy: () => busyPath(pathname) || !!scene,
  })
  // Visit tracking for the family. No path is sent.
  const visited = useRef<string | null>(null)
  useEffect(() => {
    if (!userId || isAdmin(userId) || visited.current === pathname) return
    recordVisit(visited.current === null)
    visited.current = pathname
  }, [userId, pathname])

  const page = (children: React.ReactNode) => (
    <Page viewAs={viewAs} onViewAs={onViewAs}>{children}</Page>
  )

  const gated = (children: React.ReactNode) => page(<Gated viewAs={viewAs?.userId}>{children}</Gated>)

  useEffect(() => {
    if (!loading && !userId) rememberGiftPath(entryPath)
  }, [loading])

  return (
    <div className="bg-gray-900 text-white flex flex-col" style={{ height: '100dvh' }}>
      <TakeoverContext.Provider value={takeover}>
        {userId && <UserChip />}
        {scene && (
          <TakeoverScene
            systemName={takeover.systemName}
            goodAiName={takeover.goodAiName}
            onDone={() => {
              markSceneSeen(userId)
              setScenesSeen((n) => n + 1)
            }}
          />
        )}
        <Routes>
          <Route
            path="/login"
            element={userId ? <Navigate to="/" replace /> : <LoginPage appName="Xmas" appIcon={giftIcon} />}
          />
          <Route path="/beta" element={<BetaPage />} />
          <Route path="/" element={page(<HomePage viewAs={viewAs} />)} />
          {isAdmin(userId) && !viewAs && <Route path="/tags" element={page(<TagsPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/gifts/new" element={page(<NewGiftPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/gifts/:id" element={page(<GiftByIdPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/write" element={page(<WriteTagsPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/system" element={page(<SystemSettingsPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/system/preview/:stage" element={page(<SystemPreviewPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/opening" element={page(<OpeningPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/puzzles" element={page(<PuzzlesPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/story-puzzles" element={page(<MysteriesPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/tag-puzzles" element={page(<TagPuzzlesPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/activity" element={page(<ActivityPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/clues" element={page(<CluesPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/answers" element={page(<AnswersPage />)} />}
          {isAdmin(userId) && !viewAs && <Route path="/groups" element={page(<ConnAdminPage />)} />}
          {isAdmin(userId) && !viewAs && (
            <Route path="/puzzles/:date/try" element={page(<Trial>{(restart) => <WordGamePage trial onRestart={restart} />}</Trial>)} />
          )}
          {isAdmin(userId) && !viewAs && (
            <Route path="/groups/:id/try" element={page(<Trial>{(restart) => <ConnGamePage trial onRestart={restart} />}</Trial>)} />
          )}
          {isAdmin(userId) && !viewAs && <Route path="/snowflakes" element={page(<SnowAdminPage />)} />}
          {isAdmin(userId) && !viewAs && (
            <Route path="/snowflakes/:date/try" element={page(<Trial>{(restart) => <SnowflakePage trial onRestart={restart} />}</Trial>)} />
          )}
          {isAdmin(userId) && !viewAs && (
            <Route path="/remote" element={page(<Suspense fallback={null}><RemotePage /></Suspense>)} />
          )}
          <Route path="/play" element={page(<Play />)} />
          <Route path="/clue" element={page(<EnterCluePage />)} />
          <Route path="/snowflake" element={gated(<SnowflakeListPage viewAs={viewAs?.userId} />)} />
          <Route path="/snowflake/:date" element={gated(<SnowflakePage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/connections" element={gated(<ConnListPage viewAs={viewAs?.userId} />)} />
          <Route path="/connections/:id" element={gated(<ConnGamePage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/decoder" element={gated(<DecoderPage viewAs={viewAs?.userId} />)} />
          <Route path="/day/:date" element={gated(<DayPage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/hunt" element={gated(<GamePage viewAs={viewAs?.userId} />)} />
          <Route path="/order/:id" element={gated(<OrderPage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/solved" element={<Navigate to="/hunt" replace />} />
          <Route path="/solved/:id" element={gated(<SolvedPuzzlePage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/leaderboard" element={gated(<LeaderboardPage viewAs={viewAs?.userId} />)} />
          <Route path="/words" element={gated(<WordListPage viewAs={viewAs?.userId} />)} />
          <Route path="/words/:date" element={gated(<WordGamePage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/found/:ref" element={page(<FoundGiftPage key={pathname} viewAs={viewAs?.userId} />)} />
          <Route path="/present/:boxId" element={page(<BoxPresent key={pathname} viewAs={viewAs?.userId} />)} />
          <Route
            path="/g/:publicId"
            element={!loading && !userId ? <LoggedOutScan /> : page(<GiftPage viewAs={viewAs} />)}
          />
          <Route
            path="/c/:publicId"
            element={!loading && !userId ? <LoggedOutScan clue /> : page(<CluePage key={pathname} viewAs={viewAs?.userId} />)}
          />
          <Route path="*" element={loading ? null : <Navigate to="/" replace />} />
        </Routes>
        {/* Above the Decoder's full-screen camera. */}
        {update && <UpdateBar className="relative z-40" />}
      </TakeoverContext.Provider>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* The TV's status board: outside the sign-in, the header and the themed app. */}
        <Route path="/terminal" element={<TerminalPage />} />
        <Route path="/terminal/preview" element={<TerminalPage preview />} />
        <Route
          path="*"
          element={
            <AuthProvider>
              <AppShell />
            </AuthProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}
