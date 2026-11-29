import { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AuthProvider, AuthGuard, LoginPage, BetaPage, useAuth, UserChip } from '@repo/auth'
import HomePage from './pages/HomePage'
import GiftPage from './pages/GiftPage'
import { rememberGiftPath } from './returnPath'

const giftIcon = (
  <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 12v9h16v-9M3 8h18v4H3V8Zm9 0v13M12 8C9 8 7 7 7 5.5S8 3 9.5 3C11 3 12 8 12 8Zm0 0c3 0 5-1 5-2.5S16 3 14.5 3C13 3 12 8 12 8Z" />
  </svg>
)

function Page({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <>
        <header className="flex items-center px-4 py-3 border-b border-gray-700" style={{ paddingTop: 'max(0.75rem, var(--sat))' }}>
          <span className="text-white font-semibold">Xmas</span>
        </header>
        <div className="flex-1 min-h-0 overflow-auto">{children}</div>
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
  useEffect(() => {
    if (!loading && !userId) rememberGiftPath(entryPath)
  }, [loading])

  return (
    <div className="bg-gray-900 text-white flex flex-col" style={{ height: '100dvh' }}>
      {userId && <UserChip />}
      <Routes>
        <Route
          path="/login"
          element={userId ? <Navigate to="/" replace /> : <LoginPage appName="Xmas" appIcon={giftIcon} />}
        />
        <Route path="/beta" element={<BetaPage />} />
        <Route path="/" element={<Page><HomePage /></Page>} />
        <Route path="/g/:publicId" element={<Page><GiftPage /></Page>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </BrowserRouter>
  )
}
