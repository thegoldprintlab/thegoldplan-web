import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useBilling } from '../context/BillingContext'
import { FREE_PLAN, PLANS } from '../lib/plans'
import { checkoutUrl } from '../lib/billing'
import { trackEvent } from '../lib/analytics'
import { FaqSection } from '../components/Proof'

/** Public pricing page (B1) — no login needed to browse. */
export default function Pricing() {
  const { session, isDemo } = useAuth()
  const billing = useBilling()
  const navigate = useNavigate()
  const [busy, setBusy] = useState<string | null>(null)

  // A demo session is a fake user (id 'demo-user'). Passing it to Stripe would
  // charge a real card and hand the webhook a user_id that does not exist, so
  // the buyer pays and gets nothing. Demo visitors must sign up first.
  const realSession = isDemo ? null : session

  function go(paymentLink: string, planId: string) {
    if (!paymentLink) {
      trackEvent('checkout_unavailable', { plan_id: planId })
      setBusy(planId)
      setTimeout(() => setBusy(null), 2500)
      return
    }
    // No real account = no client_reference_id = the webhook cannot attach the
    // payment to anyone. Send them straight to sign up with a return path.
    if (!realSession) {
      trackEvent('pricing_signup_redirect', { plan_id: planId })
      navigate('/app?mode=signup&next=/pricing')
      return
    }
    // Funnel step: the click that hands off to Stripe. Pair with Stripe's own
    // checkout.session.completed webhook to measure click -> paid conversion.
    trackEvent('begin_checkout', { plan_id: planId, currency: 'USD' })
    const url = checkoutUrl(paymentLink, realSession.user.email ?? null, realSession.user.id ?? null)
    window.location.href = url
  }

  return (
    <div className="pricing">
      <nav className="landing-nav">
        <Link className="nav-brand" to="/">
          <span className="nav-logo" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
              <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
            </svg>
          </span>
          The Gold Plan
        </Link>
        <div className="landing-cta">
          <Link className="btn btn-ghost" to="/app/sim?demo=1">
            Simulator
          </Link>
          <Link className="btn btn-ghost" to="/lot-size-calculator">
            Lot calculator
          </Link>
          <Link className="btn btn-ghost" to="/app?mode=login">
            Log in
          </Link>
          <Link className="btn btn-primary" to="/app?demo=1">
            Try demo
          </Link>
        </div>
      </nav>
      <header className="pricing-hero">
        <h1 className="landing-title">
          Start free. <span className="landing-title-accent">Upgrade when it earns it.</span>
        </h1>
        <p className="landing-sub">
          Log your first 25 trades and replay the latest XAUUSD M1 month free — no card required.
          Upgrade anytime to unlock all 4 years of replay history, MT5 bulk import, and unlimited trades.
        </p>
      </header>

      <section className="pricing-grid pricing-grid-3">
        <div className="pricing-card panel">
          <h2>{FREE_PLAN.name}</h2>
          <div className="pricing-price">
            <span className="pricing-num">${FREE_PLAN.price}</span>
            <span className="pricing-int">{FREE_PLAN.interval}</span>
          </div>
          <p className="muted pricing-tagline">{FREE_PLAN.tagline}</p>
          <ul className="pricing-features">
            {FREE_PLAN.features.map((f) => (
              <li key={f}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {f}
              </li>
            ))}
          </ul>
          <Link
            className="btn btn-lg"
            to={realSession ? '/app' : '/app?mode=signup'}
            onClick={() => trackEvent('free_signup_click', { source: 'pricing_card' })}
          >
            {realSession ? 'Open workspace' : FREE_PLAN.cta}
          </Link>
        </div>

        {PLANS.map((p) => (
          <div key={p.id} className={`pricing-card panel${p.featured ? ' featured' : ''}`}>
            {p.badge && <div className="pricing-badge">{p.badge}</div>}
            <h2>{p.name}</h2>
            <div className="pricing-price">
              {p.compareAtPrice && <span className="pricing-compare">${p.compareAtPrice}</span>}
              <span className="pricing-num">${p.price}</span>
              <span className="pricing-int">{p.interval}</span>
            </div>
            <p className="muted pricing-tagline">{p.tagline}</p>
            <ul className="pricing-features">
              {p.features.map((f) => (
                <li key={f}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {f}
                </li>
              ))}
            </ul>
            {p.paymentLink ? (
              <button className={`btn ${p.featured ? 'btn-primary' : 'btn'} btn-lg`} onClick={() => go(p.paymentLink, p.id)}>
                {busy === p.id ? 'Billing coming soon…' : realSession ? p.cta : `Sign up & ${p.cta.toLowerCase()}`}
              </button>
            ) : (
              <button className={`btn ${p.featured ? 'btn-primary' : 'btn'} btn-lg`} onClick={() => go('', p.id)}>
                {busy === p.id ? 'Billing coming soon…' : p.cta}
              </button>
            )}
          </div>
        ))}
      </section>

      <section className="pricing-foot">
        <p className="muted" style={{ textAlign: 'center' }}>
          {realSession ? (
            <>
              Logged in as <b>{realSession.user.email}</b>. Your subscription activates automatically after payment.
            </>
          ) : (
            <>
              Clicking a plan creates your free account first, then sends you straight to Stripe checkout so your access activates immediately.
              {' '}Already have an account? <Link to="/app?mode=login&next=/pricing">Log in</Link>.
            </>
          )}
        </p>
        {billing.enabled && billing.active && (
          <p className="form-ok" style={{ textAlign: 'center' }}>
            You're on an active plan — thank you.
          </p>
        )}
        <p className="muted" style={{ fontSize: '0.82rem', textAlign: 'center' }}>
          Secure checkout by Stripe in USD · Cancel anytime from Account &amp; Billing · Questions before paying? Email{' '}
          <a href="mailto:salam@arfasyrf.com">salam@arfasyrf.com</a> or DM{' '}
          <a href="https://x.com/TheGoldPrintApp" target="_blank" rel="noopener noreferrer">@TheGoldPrintApp</a>.
        </p>
      </section>

      <FaqSection title="Before you pay" />
    </div>
  )
}
