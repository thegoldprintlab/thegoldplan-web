import { Link } from 'react-router-dom'
import { CookieSettingsLink } from '../components/CookieBanner'
import { ProofSection, StepsSection, FaqSection } from '../components/Proof'
import ThemeSwitcher from '../components/ThemeSwitcher'
import { trackEvent } from '../lib/analytics'
import { useAppTheme } from '../lib/theme'

const DESIGN_LABELS = {
  gold: 'Gold',
  linear: 'Linear',
  mono: 'Mono',
} as const

export default function Landing() {
  const { design, theme } = useAppTheme()
  const simPreviewSrc = `/previews/simulator-${design}-${theme}.webp`
  const dashPreviewSrc = `/previews/dashboard-${design}-${theme}.webp`
  const themeTag = `${DESIGN_LABELS[design]} · ${theme === 'dark' ? 'Dark' : 'Light'}`

  return (
    <div className="landing">
      {/* ── Hero ─────────────────────────────────────────── */}
      <header className="landing-hero">
        <nav className="landing-nav">
          <span className="nav-brand">
            <span className="nav-logo" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
                <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
              </svg>
            </span>
            The Gold Plan
          </span>
          <div className="landing-cta">
            <Link
              className="btn btn-ghost"
              to="/app/sim?demo=1"
              onClick={() => trackEvent('simulator_open', { source: 'landing_nav' })}
            >
              Simulator
            </Link>
            <Link className="btn btn-ghost" to="/lot-size-calculator">
              Lot calculator
            </Link>
            <Link className="btn btn-ghost" to="/pricing">
              Pricing
            </Link>
            <Link className="btn btn-ghost" to="/app?mode=login">
              Log in
            </Link>
            <Link
              className="btn btn-ghost"
              to="/app?demo=1"
              onClick={() => trackEvent('demo_open', { source: 'landing_nav' })}
            >
              Try demo
            </Link>
          </div>
          <details className="landing-menu">
            <summary className="btn">Menu</summary>
            <div className="landing-menu-list">
            <Link
              className="btn btn-ghost"
              to="/app/sim?demo=1"
              onClick={() => trackEvent('simulator_open', { source: 'landing_nav' })}
            >
              Simulator
            </Link>
            <Link className="btn btn-ghost" to="/lot-size-calculator">
              Lot calculator
            </Link>
            <Link className="btn btn-ghost" to="/pricing">
              Pricing
            </Link>
            <Link className="btn btn-ghost" to="/app?mode=login">
              Log in
            </Link>
            <Link
              className="btn btn-ghost"
              to="/app?demo=1"
              onClick={() => trackEvent('demo_open', { source: 'landing_nav' })}
            >
              Try demo
            </Link>
          </div>
          </details>
        </nav>

        <div className="landing-hero-inner">
          <h1 className="landing-title">
            Replay 4 years of XAUUSD M1.
            <br />
            <span className="landing-title-accent">Protect every daily drawdown.</span>
          </h1>
          <p className="landing-sub">
            The Gold Plan combines a bar-by-bar XAUUSD M1 chart simulator with a prop-firm daily
            loss kill switch and trading journal. Start free with 25 trades and the latest M1 month
           . No card required.
          </p>
          <div className="landing-hero-actions">
            <Link
              className="btn btn-primary btn-lg"
              to="/app/sim?demo=1"
              onClick={() => trackEvent('simulator_open', { source: 'landing_hero' })}
            >
              Try the chart simulator
            </Link>
            <Link
              className="btn btn-lg"
              to="/app?mode=signup"
              onClick={() => trackEvent('free_signup_click', { source: 'landing_hero' })}
            >
              Start free account
            </Link>
          </div>
        </div>
      </header>

      {/* ── Product preview screenshots (switches live with 3 themes) ── */}
      <section className="landing-section landing-showcase-section">
        <div className="page-head landing-showcase-head">
          <div>
            <h2>See the actual workspace before you pay</h2>
            <p className="muted landing-showcase-sub">
              Showing real app captures in <b>{themeTag}</b>: switch designs or light/dark to preview all 3 themes live.
            </p>
          </div>
          <ThemeSwitcher />
        </div>
        <div className="landing-showcase-grid">
          <figure className="panel landing-showcase-card">
            <Link
              to="/app/sim?demo=1"
              className="landing-showcase-frame"
              onClick={() => trackEvent('simulator_open', { source: 'landing_preview_img', design, theme })}
            >
              <img
                key={simPreviewSrc}
                src={simPreviewSrc}
                alt={`XAUUSD M1 bar-by-bar chart simulator in ${themeTag} theme with trade ticket, drawing tools, and prop challenge bar`}
                loading="eager"
              />
            </Link>
            <figcaption className="landing-showcase-cap">
              <div>
                <h3>4-Year XAUUSD M1 Chart Simulator</h3>
                <p>
                  Replay M1–H4 candles at 0.5x–16x with SL/TP execution, news markers, and prop-firm
                  challenge rules. No separate replay subscription.
                </p>
              </div>
              <Link
                className="btn btn-sm"
                to="/app/sim?demo=1"
                onClick={() => trackEvent('simulator_open', { source: 'landing_preview_btn', design, theme })}
              >
                Launch simulator →
              </Link>
            </figcaption>
          </figure>

          <figure className="panel landing-showcase-card">
            <Link
              to="/app?demo=1"
              className="landing-showcase-frame"
              onClick={() => trackEvent('demo_open', { source: 'landing_preview_img', design, theme })}
            >
              <img
                key={dashPreviewSrc}
                src={dashPreviewSrc}
                alt={`The Gold Plan dashboard in ${themeTag} theme showing KPIs, daily equity curve, and Emotion vs Net P&L`}
                loading="eager"
              />
            </Link>
            <figcaption className="landing-showcase-cap">
              <div>
                <h3>Kill Switch &amp; Emotion Scoreboards</h3>
                <p>
                  Track today's drawdown against your per-account limit and see in black and white
                  how Calm &amp; Focused compares to FOMO and Revenge Trading.
                </p>
              </div>
              <Link
                className="btn btn-sm"
                to="/app?demo=1"
                onClick={() => trackEvent('demo_open', { source: 'landing_preview_btn', design, theme })}
              >
                Open live demo →
              </Link>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ── Stats strip — the author's own accounts, not the demo dataset.
              NOTE: these are static copy. If the real numbers change, update
              them here; they are not read from the database. ── */}
      <section className="landing-strip">
        <div className="landing-strip-item">
          <div className="landing-strip-num">4 yrs</div>
          <div className="landing-strip-label">real XAUUSD M1 replay data</div>
        </div>
        <div className="landing-strip-item">
          <div className="landing-strip-num">1,517</div>
          <div className="landing-strip-label">trades logged in my own accounts</div>
        </div>
        <div className="landing-strip-item">
          <div className="landing-strip-num">3</div>
          <div className="landing-strip-label">accounts I run this journal on</div>
        </div>
        <div className="landing-strip-item">
          <div className="landing-strip-num">100%</div>
          <div className="landing-strip-label">your data, private (RLS)</div>
        </div>
      </section>

      {/* ── Problem / founder note / what this is not ────── */}
      <ProofSection />

      {/* ── Features (6 balanced cards — 2 clean rows of 3) ── */}
      <section className="landing-section">
        <div className="page-head">
          <div>
            <h2>Everything you need to trade XAUUSD deliberately</h2>
          </div>
        </div>

        <div className="landing-grid">
          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 20V9M10 20V4M16 20v-7M22 20V12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3>4-year XAUUSD M1 simulator</h3>
            <p>
              Replay real gold M1 data bar by bar across M1–H4 with drawing tools, economic news
              markers, and prop-firm challenge evaluation.
            </p>
          </div>

          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M12 3l7 3v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M9 12l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3>Daily loss kill switch</h3>
            <p>Set one daily loss limit per account. Get warned at 50%, 80%, and 100% before one red session breaches your prop drawdown.</p>
          </div>

          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="4" y="4" width="16" height="16" rx="3" stroke="currentColor" strokeWidth="1.6" />
                <path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3>MT5 import &amp; fast logging</h3>
            <p>Upload your MT5 Excel report in seconds, log manually with live pip math, or push trades straight from iOS Shortcuts.</p>
          </div>

          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
                <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3>Session &amp; emotion scoreboards</h3>
            <p>Break down P&amp;L and win rate by London/NY/Tokyo session, setup, and emotional state so you repeat what actually pays.</p>
          </div>

          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M3 3v18h18" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                <path d="m7 14 4-4 3 3 5-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <h3>Monte Carlo trading plan</h3>
            <p>Stress-test your risk per trade and daily drawdown rules against your own journal numbers before starting your next challenge.</p>
          </div>

          <div className="panel landing-card">
            <div className="landing-card-icon" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M8 9h8M8 13h5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <h3>Share cards &amp; private data</h3>
            <p>Export clean daily recap cards for X in one click. Every account is isolated with row-level security, so only you see your trades.</p>
          </div>
        </div>
      </section>

      {/* ── How it works + FAQ ───────────────────────────── */}
      <StepsSection />

      <section className="landing-section">
        <div className="panel landing-notice landing-honest" role="note">
          <h3>No testimonials here yet, on purpose</h3>
          <p>
            This app is new and I would rather show you nothing than show you a quote I made up.
            What you can check today: test the{' '}
            <Link to="/app/sim?demo=1">chart simulator demo</Link>, inspect the{' '}
            <Link to="/app?demo=1">live journal preview</Link>, read the{' '}
            <Link to="/help">full guide</Link>, follow build updates on X at{' '}
            <a href="https://x.com/TheGoldPrintApp" target="_blank" rel="noopener noreferrer">
              @TheGoldPrintApp
            </a>
            , or email me at{' '}
            <a href="mailto:salam@arfasyrf.com">salam@arfasyrf.com</a> and ask anything before you
            pay. That is the honest version of proof.
          </p>
        </div>
      </section>

      <FaqSection />

      {/* ── CTA ──────────────────────────────────────────── */}
      <section className="landing-section landing-cta-band">
        <div className="panel landing-cta-card">
          <h2>Start trading XAUUSD with a plan today</h2>
          <p className="landing-sub">
            Test the 4-year M1 simulator and live journal demo right now. No sign-up required.
          </p>
          <div className="landing-hero-actions">
            <Link
              className="btn btn-primary btn-lg"
              to="/app/sim?demo=1"
              onClick={() => trackEvent('simulator_open', { source: 'landing_bottom_cta' })}
            >
              Try the chart simulator
            </Link>
            <Link
              className="btn btn-lg"
              to="/app?demo=1"
              onClick={() => trackEvent('demo_open', { source: 'landing_bottom_cta' })}
            >
              Explore journal demo
            </Link>
            <Link className="btn btn-ghost btn-lg" to="/pricing">
              See pricing
            </Link>
            <Link className="btn btn-ghost btn-lg" to="/lot-size-calculator">
              Free lot calculator
            </Link>
            <Link className="btn btn-ghost btn-lg" to="/help">
              How to use
            </Link>
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <span className="nav-brand">
          <span className="nav-logo" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
              <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
            </svg>
          </span>
          The Gold Plan
        </span>
        <span className="landing-footer-note">
          thegoldplan.my. Built for deliberate XAUUSD trading ·{' '}
          <a href="https://x.com/TheGoldPrintApp" target="_blank" rel="noopener noreferrer">
            @TheGoldPrintApp
          </a>{' '}
          · <a href="mailto:salam@arfasyrf.com">salam@arfasyrf.com</a>
        </span>
        <span className="landing-footer-note landing-footer-links">
          <Link to="/xauusd-trading-journal">XAUUSD journal</Link> ·
          <Link to="/prop-firm-daily-loss-tracker">Daily loss tracker</Link> ·
          <Link to="/mt5-trading-journal-import">MT5 import</Link> ·
          <Link to="/trading-journal-vs-excel">Journal vs Excel</Link> ·
          <Link to="/trading-journal-emotions">Emotions</Link> ·
          <Link to="/lot-size-calculator">Lot size calculator</Link> ·
          <Link to="/pip-value-calculator">Pip value calculator</Link> ·
          <Link to="/xauusd-session-times">Session times</Link> ·
          <Link to="/trading-plan-template">Trading plan template</Link>
        </span>
        <span className="landing-footer-note">
          <Link to="/privacy">Privacy</Link> · <CookieSettingsLink />
        </span>
      </footer>
    </div>
  )
}
