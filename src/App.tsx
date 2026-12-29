import { BrowserRouter, Routes, Route, Link, useNavigate } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { DataProvider } from './context/DataContext'
import { BillingProvider } from './context/BillingContext'
import Auth from './components/Auth'
import SetPassword from './components/SetPassword'
import Nav from './components/Nav'
import ThemeSwitcher from './components/ThemeSwitcher'
import AnalyticsRouteTracker from './components/AnalyticsRouteTracker'
import CanonicalRouteTracker from './components/CanonicalRouteTracker'

// Simulator dibundel berasingan — lightweight-charts + enjin replay tak
// perlu masuk bundle utama untuk pengguna yang cuma nak guna journal.
const Simulator = lazy(() => import('./pages/Simulator'))
const InputForm = lazy(() => import('./pages/InputForm'))
const TradingLog = lazy(() => import('./pages/TradingLog'))
const SettingsPage = lazy(() => import('./pages/Settings'))
const AccountPage = lazy(() => import('./pages/Account'))
const AdminPage = lazy(() => import('./pages/Admin'))
const HowToUse = lazy(() => import('./pages/HowToUse'))
const ImportPage = lazy(() => import('./pages/Import'))
const PlanGenerator = lazy(() => import('./pages/PlanGenerator'))
const Pricing = lazy(() => import('./pages/Pricing'))
const Privacy = lazy(() => import('./pages/Privacy'))
const LotCalculator = lazy(() => import('./pages/LotCalculator'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
import NotFound from './pages/NotFound'
import Landing from './pages/Landing'
import { getSupabase } from './lib/supabase'
import { exitDemoPreview } from './lib/demo'
import { trackEvent } from './lib/analytics'

function Shell() {
  const { session, isDemo, loading, configured, disabled } = useAuth()
  const navigate = useNavigate()

  if (!configured && !isDemo) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2.5 21 7v10l-9 4.5L3 17V7l9-4.5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
              <path d="M3 7l9 4.5L21 7M12 11.5V21.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="auth-title">The Gold Plan</h1>
          <p className="auth-sub">
            App is not connected to Supabase yet. Add <code>VITE_SUPABASE_URL</code> and{' '}
            <code>VITE_SUPABASE_ANON_KEY</code> to your <code>.env</code> file, then rebuild.
          </p>
        </div>
      </div>
    )
  }

  if (loading) {
    return <div className="page-loading">Loading…</div>
  }

  if (!session) {
    return <Auth />
  }

  if (disabled) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 3l7 3v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <h1 className="auth-title">Account disabled</h1>
          <p className="auth-sub">
            Your access has been paused. Contact support to restore it.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <div className="topbar">
        <Nav />
        <div className="userbox">
          {isDemo ? (
            <>
              <Link
                className="btn btn-primary btn-sm"
                to="/app?mode=signup&next=/pricing"
                onClick={() => trackEvent('demo_upgrade_click', { source: 'topbar' })}
              >
                Create account
              </Link>
              <button
                className="btn btn-ghost btn-sm"
                onClick={() => {
                  exitDemoPreview()
                  navigate('/')
                }}
              >
                Exit demo
              </button>
            </>
          ) : (
            <>
              <span className="avatar" aria-hidden="true">
                {session.user.email?.[0]?.toUpperCase() ?? 'G'}
              </span>
              <span className="user-email">{session.user.email}</span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={async () => {
                  exitDemoPreview()
                  await getSupabase().auth.signOut()
                }}
              >
                Log out
              </button>
            </>
          )}
          <ThemeSwitcher />
        </div>
      </div>
      <main className="main">
        <DataProvider>
          <BillingProvider>
            <Suspense fallback={<div className="page-loading">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/input" element={<InputForm />} />
              <Route path="/log" element={<TradingLog />} />
              <Route path="/import" element={<ImportPage />} />
              <Route path="/plan" element={<PlanGenerator />} />
              <Route
                path="/sim"
                element={
                  <Suspense fallback={<div className="page-loading">Loading simulator…</div>}>
                    <Simulator />
                  </Suspense>
                }
              />
              <Route path="/help" element={<HowToUse />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Dashboard />} />
            </Routes>
            </Suspense>
          </BillingProvider>
        </DataProvider>
      </main>
    </div>
  )
}

// Recovery links land wherever Supabase's redirect allowlist points, so the
// set-password screen has to sit above the routes, not inside /app.
function AppRoutes() {
  const { recovery, clearRecovery } = useAuth()
  if (recovery) return <SetPassword onDone={clearRecovery} />
  return (
    <Suspense fallback={<div className="page-loading">Loading…</div>}>
    <Routes>
      {/* Public landing page — no login needed */}
      <Route path="/" element={<Landing />} />
      {/* Public pricing page — no login needed */}
      <Route path="/pricing" element={<Pricing />} />
      {/* Privacy policy — public, linked from footer + cookie banner */}
      <Route path="/privacy" element={<Privacy />} />
      {/* Public how-to-use — no login needed */}
      <Route path="/help" element={<HowToUse />} />
      {/* Public lot size calculator — the free SEO entry point */}
      <Route path="/lot-size-calculator" element={<LotCalculator />} />
      {/* The authenticated app */}
      <Route path="/app/*" element={<Shell />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AnalyticsRouteTracker />
      <CanonicalRouteTracker />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
