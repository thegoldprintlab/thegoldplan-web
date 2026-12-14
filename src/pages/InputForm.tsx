import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useBilling } from '../context/BillingContext'
import { insertTrade, computePips, currentVolatility } from '../lib/api'
import { FREE_TRADE_LIMIT } from '../lib/plans'
import { todayISO } from '../lib/stats'
import type { Direction } from '../lib/types'

export default function InputForm() {
  const { trades, settings, reload, demoMode } = useData()
  const { enabled: billingEnabled, active: subActive } = useBilling()
  const freeTier = billingEnabled && !subActive && !demoMode
  const atFreeLimit = freeTier && trades.length >= FREE_TRADE_LIMIT
  const [tradeDate, setTradeDate] = useState(todayISO())
  const [account, setAccount] = useState(settings.accounts[0] ?? '')
  const [session, setSession] = useState(settings.sessions[0] ?? '')
  const [setup, setSetup] = useState(settings.setups[0] ?? '')
  const [direction, setDirection] = useState<Direction>('BUY')
  const [entry, setEntry] = useState('')
  const [exit, setExit] = useState('')
  const [volume, setVolume] = useState('')
  const [profit, setProfit] = useState('')
  const [emotion, setEmotion] = useState(settings.emotions[0] ?? '')
  const [notes, setNotes] = useState('')
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const entryNum = parseFloat(entry)
  const exitNum = parseFloat(exit)
  const volumeNum = parseFloat(volume)
  const profitNum = parseFloat(profit)
  const valid =
    Number.isFinite(entryNum) && entryNum > 0 &&
    Number.isFinite(exitNum) && exitNum > 0 &&
    Number.isFinite(volumeNum) && volumeNum > 0 &&
    Number.isFinite(profitNum) &&
    Boolean(tradeDate) && Boolean(account)
  const pips = valid ? computePips(direction, entryNum, exitNum) : 0
  const vol = currentVolatility()

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!valid || demoMode) {
      setMsg({ ok: true, text: 'Preview mode — trades are not saved here. Create a free account to log up to 25 trades.' })
      return
    }
    if (atFreeLimit) {
      setMsg({ ok: false, text: `Free plan limit reached (${FREE_TRADE_LIMIT} trades). Upgrade to log unlimited trades.` })
      return
    }
    setBusy(true)
    setMsg(null)
    try {
      await insertTrade({
        trade_date: tradeDate,
        account,
        session,
        setup,
        direction,
        entry_price: entryNum,
        exit_price: exitNum,
        volume: volumeNum,
        pips,
        profit_loss: profitNum,
        emotion,
        notes,
      })
      setEntry('')
      setExit('')
      setVolume('')
      setProfit('')
      setNotes('')
      setMsg({ ok: true, text: 'Trade submitted successfully' })
      await reload()
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : String(err) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Input Form</h1>
          <p className="page-sub">Log a new trade — entry, exit, volume &amp; profit are manual.</p>
        </div>
      </div>

      <form onSubmit={submit} className="panel form-grid">
        <div className="field">
          <label htmlFor="f-date">Date</label>
          <input id="f-date" type="date" required value={tradeDate} onChange={(e) => setTradeDate(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="f-account">Account</label>
          <select id="f-account" className="select" required value={account} onChange={(e) => setAccount(e.target.value)}>
            {settings.accounts.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-session">Session</label>
          <select id="f-session" className="select" required value={session} onChange={(e) => setSession(e.target.value)}>
            {settings.sessions.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-setup">Trading Setup</label>
          <select id="f-setup" className="select" required value={setup} onChange={(e) => setSetup(e.target.value)}>
            {settings.setups.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Direction</label>
          <div className="seg">
            <button type="button" className={direction === 'BUY' ? 'seg-btn active buy' : 'seg-btn'} onClick={() => setDirection('BUY')}>BUY</button>
            <button type="button" className={direction === 'SELL' ? 'seg-btn active sell' : 'seg-btn'} onClick={() => setDirection('SELL')}>SELL</button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="f-entry">Entry Price</label>
          <input id="f-entry" type="number" required step="0.01" min="0" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="e.g. 2325.50" />
        </div>
        <div className="field">
          <label htmlFor="f-exit">Exit Price</label>
          <input id="f-exit" type="number" required step="0.01" min="0" value={exit} onChange={(e) => setExit(e.target.value)} placeholder="e.g. 2330.50" />
        </div>
        <div className="field">
          <label htmlFor="f-volume">Volume (lots)</label>
          <input id="f-volume" type="number" required step="0.01" min="0" value={volume} onChange={(e) => setVolume(e.target.value)} placeholder="e.g. 0.30" />
        </div>
        <div className="field">
          <label htmlFor="f-profit">Profit / Loss ($)</label>
          <input id="f-profit" type="number" required step="0.01" value={profit} onChange={(e) => setProfit(e.target.value)} placeholder="e.g. 200.00 (negative for loss)" />
        </div>
        <div className="field">
          <label htmlFor="f-emotion">Emotion</label>
          <select id="f-emotion" className="select" required value={emotion} onChange={(e) => setEmotion(e.target.value)}>
            {settings.emotions.map((em) => (
              <option key={em} value={em}>{em}</option>
            ))}
          </select>
        </div>
        <div className="field span2">
          <label htmlFor="f-notes">Notes / Comment</label>
          <textarea id="f-notes" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Trade thesis, TradingView link, what went right/wrong…" />
        </div>

        <div className="field span2 live-calc">
          {valid ? (
            <>
              <span>
                Pips: <b className={pips >= 0 ? 'green' : 'red'}>{pips}</b>
              </span>
              <span>
                Volume: <b>{volumeNum}</b>
              </span>
              <span>
                P&L: <b className={profitNum >= 0 ? 'green' : 'red'}>{profitNum >= 0 ? '+' : '-'}${Math.abs(profitNum).toFixed(2)}</b>
              </span>
              <span className={vol === 'High Volatility' ? 'badge-volatile' : 'badge-normal'}>
                {vol === 'High Volatility' ? 'High Volatility (London–NY overlap)' : 'Normal Volatility'}
              </span>
              <span className="ready">READY</span>
            </>
          ) : (
            <span>DATA INCOMPLETE — fill entry, exit, volume and profit.</span>
          )}
        </div>

        <div className="field span2">
          <button className="btn btn-primary btn-lg" disabled={!valid || busy || atFreeLimit} type="submit">
            {busy ? 'Submitting…' : atFreeLimit ? `Free limit reached (${FREE_TRADE_LIMIT}/${FREE_TRADE_LIMIT})` : 'Submit Trade'}
          </button>
        </div>
        {msg && (
          <div className={`field span2 ${msg.ok ? 'form-ok' : 'form-err'}`}>
            {msg.text}
          </div>
        )}
        {freeTier && (
          <div className="field span2 upgrade-prompt">
            <p>
              {atFreeLimit ? (
                <>
                  <b>Free plan limit reached ({FREE_TRADE_LIMIT}/{FREE_TRADE_LIMIT} trades).</b>{' '}
                  Upgrade for unlimited trade logging, MT5 bulk import, and all 4 years of XAUUSD M1 replay.
                </>
              ) : (
                <>
                  <b>Free plan:</b> {trades.length} of {FREE_TRADE_LIMIT} trades used.{' '}
                  Upgrade anytime for unlimited trades, MT5 Excel import, and full 4-year M1 replay.
                </>
              )}
            </p>
            <Link className="btn btn-primary btn-sm" to="/pricing">
              See pricing
            </Link>
          </div>
        )}
      </form>
    </div>
  )
}
