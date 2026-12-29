import { Link } from 'react-router-dom'

const links = [
  { to: '/app/sim?demo=1', label: 'Simulator' },
  { to: '/lot-size-calculator', label: 'Lot calculator' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/help', label: 'Guide' },
  { to: '/app?mode=login', label: 'Log in' },
  { to: '/app?demo=1', label: 'Try demo' },
]

export default function PublicNav({ className = '' }: { className?: string }) {
  const items = links.map((l) => (
    <Link key={l.to} className="btn btn-ghost" to={l.to}>
      {l.label}
    </Link>
  ))
  return (
    <nav className={`landing-nav ${className}`}>
      <Link className="nav-brand" to="/">
        <span className="nav-logo" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 3 21 12 12 21 3 12 12 3Z" fill="var(--primary)" />
            <path d="M12 7 16.5 12 12 17 7.5 12 12 7Z" fill="var(--surface)" />
          </svg>
        </span>
        The Gold Plan
      </Link>
      <div className="landing-cta">{items}</div>
      <details className="landing-menu">
        <summary className="btn">Menu</summary>
        <div className="landing-menu-list">{items}</div>
      </details>
    </nav>
  )
}
