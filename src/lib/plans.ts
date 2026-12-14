import type { PlanId } from './types'

/** Free account limits — generous enough to test with your own trades & latest M1 month. */
export const FREE_TRADE_LIMIT = 25
export const FREE_SIM_MONTHS = 1

export interface Plan {
  id: PlanId
  name: string
  price: number
  compareAtPrice?: number
  interval: string
  tagline: string
  badge?: string
  features: string[]
  cta: string
  featured: boolean
  /** Stripe Payment Link URL. Empty = billing not wired yet. */
  paymentLink: string
}

export const FREE_PLAN = {
  id: 'free' as const,
  name: 'Free',
  price: 0,
  interval: 'forever',
  tagline: 'No card required. Test with your own trades first.',
  features: [
    `Up to ${FREE_TRADE_LIMIT} logged trades saved privately`,
    'Latest full month of XAUUSD M1 chart simulator',
    'Per-account daily loss kill switch (50% / 80% / 100%)',
    'Dashboard analytics, equity curve & emotion scoreboards',
    'All 3 workspace themes (Gold, Linear, Mono)',
  ],
  cta: 'Create free account',
}

function envLink(key: string): string {
  const v = import.meta.env[key]
  return typeof v === 'string' ? v.trim() : ''
}

function envNum(key: string): number | null {
  const raw = envLink(key)
  if (!raw) return null
  const n = Number(raw)
  return Number.isFinite(n) && n > 0 ? n : null
}

const foundingPrice = envNum('VITE_FOUNDING_LIFETIME_PRICE')
const foundingSpots = envLink('VITE_FOUNDING_SPOTS')

export const PLANS: Plan[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 19,
    interval: '/month',
    tagline: 'Flexible, cancel anytime.',
    features: [
      'Full 4-year XAUUSD M1 chart simulator (replay + challenge mode)',
      'Unlimited trade logging & per-account kill switch',
      'MT5 Excel report bulk import',
      'Session, setup & emotion scoreboards',
      'Monte Carlo trading plan check',
      'Share card generator & Quick Log API (iOS Shortcuts)',
    ],
    cta: 'Start monthly',
    featured: false,
    paymentLink: envLink('VITE_STRIPE_LINK_MONTHLY'),
  },
  {
    id: 'lifetime',
    name: foundingPrice ? 'Founding Lifetime' : 'Lifetime',
    price: foundingPrice ?? 149,
    compareAtPrice: foundingPrice ? 149 : undefined,
    interval: 'one-time',
    tagline: foundingPrice
      ? `Founding member rate${foundingSpots ? ` — first ${foundingSpots} traders` : ''}. Pay once, own it forever.`
      : 'Pay once — less than 8 months of Monthly.',
    badge: foundingPrice ? 'Founding offer' : 'One-time · Best value',
    features: [
      'Everything in Monthly — full 4-year M1 simulator & unlimited journal',
      'One payment, zero recurring subscriptions',
      'All future XAUUSD data & feature updates included',
      'Direct founder email support (salam@arfasyrf.com)',
    ],
    cta: 'Get lifetime access',
    featured: true,
    paymentLink: envLink('VITE_STRIPE_LINK_LIFETIME'),
  },
]

export function planById(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0]
}
