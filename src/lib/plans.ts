import type { PlanId } from './types'

export interface Plan {
  id: PlanId
  name: string
  price: number
  interval: string
  tagline: string
  badge?: string
  features: string[]
  cta: string
  featured: boolean
  /** Stripe Payment Link URL. Empty = billing not wired yet. */
  paymentLink: string
}

function envLink(key: string): string {
  const v = import.meta.env[key]
  return typeof v === 'string' ? v.trim() : ''
}

export const PLANS: Plan[] = [
  {
    id: 'monthly',
    name: 'Monthly',
    price: 19,
    interval: '/month',
    tagline: 'Flexible, cancel anytime.',
    features: [
      '4-year XAUUSD M1 chart simulator (replay + challenge mode)',
      'Per-account daily loss kill switch (50% / 80% / 100% alerts)',
      'MT5 Excel report import & fast trade logging',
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
    name: 'Lifetime',
    price: 149,
    interval: 'one-time',
    tagline: 'Pay once — less than 8 months of Monthly.',
    badge: 'One-time · Best value',
    features: [
      'Everything in Monthly — full 4-year M1 simulator & journal',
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
