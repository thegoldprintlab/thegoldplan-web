import { Link } from 'react-router-dom'

/**
 * Unknown URL page. Paired with the explicit rewrites in vercel.json: known
 * routes are served index.html, everything else falls through to a real 404.
 * This screen is the client-side half of that, so a mistyped /pricng does not
 * silently look like the homepage.
 */
export default function NotFound() {
  return (
    <div className="landing notfound">
      <div className="notfound-inner">
        <p className="notfound-code num">404</p>
        <h1>That page does not exist</h1>
        <p className="landing-sub">
          The link is wrong or the page moved. The app itself is fine. Start from the homepage,
          or jump straight to the simulator demo.
        </p>
        <div className="landing-hero-actions">
          <Link className="btn btn-primary btn-lg" to="/">
            Back to homepage
          </Link>
          <Link className="btn btn-ghost btn-lg" to="/app/sim?demo=1">
            Open simulator demo
          </Link>
        </div>
      </div>
    </div>
  )
}
