import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { getSupabase } from '../lib/supabase'
import { trackEvent } from '../lib/analytics'

// Signup guna Supabase Auth asli — Custom SMTP kini HIDUP (smtp.gmail.com,
// disahkan Dis 2026), jadi emel pengesahan sebenar dihantar dan had kadar
// dinaikkan ke 30 emel/jam. Laluan interim /api/signup (cipta akaun
// pra-sahkan di server) sudah DITUTUP: ia membenarkan pendaftaran tanpa
// pengesahan emel sama sekali.

const MIN_PASSWORD = 8

function safeNext(raw: string | null): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return null
  return raw
}

export default function Auth() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  const nextPath = safeNext(searchParams.get('next'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [msg, setMsg] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const m = searchParams.get('mode')
    if (m === 'signup' || m === 'login') setMode(m)
  }, [searchParams])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMsg(null)
    const sb = getSupabase()

    if (mode === 'login') {
      const { error } = await sb.auth.signInWithPassword({ email, password })
      setBusy(false)
      if (error) {
        // GoTrue returns this when email_confirmed_at is null.
        if (/email not confirmed/i.test(error.message)) {
          setMsg('Please confirm your email first — check your inbox for the link.')
        } else {
          setMsg(error.message)
        }
        return
      }
      if (nextPath) navigate(nextPath, { replace: true })
      return
    }

    if (password.length < MIN_PASSWORD) {
      setBusy(false)
      setMsg(`Password must be at least ${MIN_PASSWORD} characters.`)
      return
    }

    // Signup asli Supabase — emel pengesahan dihantar oleh Custom SMTP.
    const { data, error } = await sb.auth.signUp({
      email,
      password,
      // Confirmation link lands in the app, not on the marketing page.
      options: { emailRedirectTo: `${window.location.origin}/app` },
    })
    setBusy(false)
    if (error) {
      setMsg(error.message)
      return
    }
    // Supabase returns 200 with an empty `identities` for an email that
    // already exists, and sends NO email. Saying "we sent a link" there is a
    // lie that leaves the user waiting forever — tell them to log in instead.
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      setMode('login')
      setMsg('That email already has an account. Log in, or use "Forgot password?" if you never confirmed it.')
      return
    }
    setSentTo(email)
    trackEvent('sign_up', { method: 'password' })
  }

  async function forgot() {
    if (!email) {
      setMsg('Type your email above first, then press "Forgot password?" again.')
      return
    }
    setBusy(true)
    setMsg(null)
    const { error } = await getSupabase().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/app`,
    })
    setBusy(false)
    setMsg(
      error ? error.message : `Reset link sent to ${email}. Check your inbox and spam folder.`,
    )
  }

  async function resend() {
    setBusy(true)
    setMsg(null)
    const sb = getSupabase()
    const { error } = await sb.auth.resend({
      type: 'signup',
      email: sentTo || email,
      options: { emailRedirectTo: `${window.location.origin}/app` },
    })
    setBusy(false)
    setMsg(error ? error.message : 'Confirmation email sent again.')
  }

  if (sentTo) {
    return (
      <div className="auth-wrap">
        <div className="auth-card">
          <div className="auth-mark" aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
              <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
            </svg>
          </div>
          <h1 className="auth-title">Confirm your email</h1>
          <p className="auth-sub">
            We sent a confirmation link to <b>{sentTo}</b>. Click it, then log in
            {nextPath === '/pricing' ? ' to finish checkout.' : '.'}
          </p>
          <div className="auth-form">
            <button className="btn btn-ghost" type="button" disabled={busy} onClick={resend}>
              {busy ? 'Sending…' : 'Resend email'}
            </button>
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => {
                setSentTo(null)
                setMode('login')
                setMsg(null)
              }}
            >
              Back to log in
            </button>
          </div>
          {msg && <div className="auth-msg">{msg}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
            <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
          </svg>
        </div>
        <h1 className="auth-title">{mode === 'signup' ? 'Create your account' : 'The Gold Plan'}</h1>
        <p className="auth-sub">
          {nextPath === '/pricing'
            ? 'Create an account first so your plan activates automatically after checkout.'
            : '4-year XAUUSD M1 simulator · kill switch · trading journal'}
        </p>
        <form onSubmit={submit} className="auth-form">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            minLength={mode === 'signup' ? MIN_PASSWORD : 6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
          />
          {mode === 'signup' && (
            <p className="auth-hint">At least {MIN_PASSWORD} characters.</p>
          )}
          <button className="btn btn-primary" disabled={busy} type="submit">
            {busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}
          </button>
          {mode === 'login' && (
            <button className="btn btn-ghost" type="button" disabled={busy} onClick={forgot}>
              Forgot password?
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setMode(mode === 'login' ? 'signup' : 'login')
              setMsg(null)
            }}
          >
            {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
          </button>
        </form>
        {msg && <div className="auth-msg">{msg}</div>}
        <p className="auth-foot">
          <Link to="/">Home</Link> · <Link to="/app/sim?demo=1">Try simulator demo</Link> · <Link to="/pricing">Pricing</Link>
        </p>
      </div>
    </div>
  )
}
