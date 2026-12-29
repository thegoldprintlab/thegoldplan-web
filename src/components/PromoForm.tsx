import { useState } from 'react'
import { useBilling } from '../context/BillingContext'
import { redeemPromo } from '../lib/promo'

export default function PromoForm() {
  const { refresh } = useBilling()
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  async function redeem(e: React.FormEvent) {
    e.preventDefault()
    if (!code.trim()) return
    setBusy(true)
    setMsg(null)
    try {
      const r = await redeemPromo(code.trim())
      setMsg({
        ok: true,
        text: `Promo activated — ${r.plan} until ${r.current_period_end ? new Date(r.current_period_end).toLocaleDateString('en-US') : '—'}.`,
      })
      setCode('')
      await refresh()
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <form onSubmit={redeem} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Promo code"
          style={{ maxWidth: 260, fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}
          aria-label="Promo code"
        />
        <button className="btn btn-primary" disabled={busy || !code.trim()}>
          {busy ? 'Activating…' : 'Activate'}
        </button>
      </form>
      {msg && (
        <div className={msg.ok ? 'form-ok' : 'form-err'} style={{ marginTop: 10 }}>
          {msg.text}
        </div>
      )}
    </>
  )
}
