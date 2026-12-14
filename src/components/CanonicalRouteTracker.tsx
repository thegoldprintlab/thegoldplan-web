import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Keeps <link rel="canonical"> in sync with the current route.
 *
 * The static canonical in index.html only covers "/". Without this, every SPA
 * route would report itself as the homepage — which suppresses indexing of
 * /pricing, /help and /privacy in Google. Renders nothing.
 *
 * Query strings are intentionally dropped: `?demo=1`, `?design=` and `?theme=`
 * are presentation-only and must not create duplicate canonical URLs.
 */
const SITE = 'https://thegoldplan.my'

const ROUTE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'The Gold Plan — XAUUSD M1 Chart Simulator & Trading Journal',
    description:
      'Replay 4 years of real XAUUSD M1 gold data bar by bar, enforce a per-account daily loss Kill Switch, import MT5 reports, and track session & emotion scoreboards.',
  },
  '/pricing': {
    title: 'Pricing — The Gold Plan XAUUSD Simulator & Journal',
    description:
      'Simple USD pricing ($19/month or $149 lifetime) for the 4-year XAUUSD M1 chart simulator, daily loss kill switch, MT5 import, and emotion scoreboards.',
  },
  '/help': {
    title: 'How to Use — The Gold Plan Guide',
    description:
      'Step-by-step guide to running the XAUUSD M1 chart simulator, configuring per-account daily loss limits, and importing MT5 Excel reports.',
  },
  '/privacy': {
    title: 'Privacy Policy — The Gold Plan',
    description:
      'How The Gold Plan protects your trading data with per-account row-level security, Stripe billing privacy, and GDPR cookie consent.',
  },
  '/app': {
    title: 'Dashboard — The Gold Plan XAUUSD Journal',
    description:
      'Live XAUUSD trading journal dashboard with daily loss Kill Switch, equity growth curve, and session, setup, and emotion scoreboards.',
  },
  '/app/sim': {
    title: 'XAUUSD M1 Chart Simulator — The Gold Plan',
    description:
      'Interactive 4-year XAUUSD M1 bar-by-bar chart replay simulator with M1–H4 timeframes, drawing tools, economic news overlay, and prop-firm challenge mode.',
  },
}

export default function CanonicalRouteTracker() {
  const location = useLocation()

  useEffect(() => {
    const path = location.pathname === '/' ? '/' : location.pathname.replace(/\/+$/, '')
    const href = `${SITE}${path}`
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!link) {
      link = document.createElement('link')
      link.setAttribute('rel', 'canonical')
      document.head.appendChild(link)
    }
    link.setAttribute('href', href)

    // Keep og:url aligned so shared links resolve to the canonical page.
    const og = document.querySelector<HTMLMetaElement>('meta[property="og:url"]')
    if (og) og.setAttribute('content', href)

    const meta = ROUTE_META[path] ?? ROUTE_META['/']
    document.title = meta.title
    const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (desc) desc.setAttribute('content', meta.description)
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    if (ogTitle) ogTitle.setAttribute('content', meta.title)
    const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]')
    if (ogDesc) ogDesc.setAttribute('content', meta.description)
  }, [location.pathname])

  return null
}
