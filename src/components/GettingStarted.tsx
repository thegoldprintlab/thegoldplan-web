import { Link } from 'react-router-dom'
import { useBilling } from '../context/BillingContext'
import PromoForm from './PromoForm'

/** Shown to a signed-in user with no trades yet: the three steps to a first result. */
export default function GettingStarted() {
  const { enabled, loading, active } = useBilling()
  const unlocked = !enabled || active

  return (
    <div className="panel">
      <h2>Get your first result</h2>
      <ol style={{ paddingLeft: 20, display: 'grid', gap: 14 }}>
        <li>
          <b>Unlock access</b>
          {loading ? null : unlocked ? (
            <div className="muted">Done. Your access is active.</div>
          ) : (
            <>
              <p className="muted">Have a promo code? Enter it here. No code? <Link to="/pricing">See plans</Link>.</p>
              <PromoForm />
            </>
          )}
        </li>
        <li>
          <b>Upload your MT5 report</b>
          <p className="muted">Export it from MT5 on a computer (the file is .xlsx).</p>
          <Link className={unlocked ? 'btn btn-primary btn-sm' : 'btn btn-sm'} to="/app/import">
            Import MT5 report
          </Link>
        </li>
        <li>
          <b>See your results</b>
          <p className="muted">Win rate, profit factor and your equity curve appear on this page.</p>
        </li>
      </ol>
      <p className="muted">
        No file yet? <Link to="/app/input">Log one trade by hand</Link>.
      </p>
    </div>
  )
}
