// New user on a phone: confirmed account -> promo -> import real MT5 report -> dashboard.
// Usage: node scripts/e2e_onboarding.mjs <baseUrl> <report.xlsx>   (creates and deletes its own user + promo code)
import { chromium } from 'playwright'
import { createClient } from '@supabase/supabase-js'
import fs from 'fs'

const env = Object.fromEntries(
  fs.readFileSync(process.env.ENV_FILE || '.env.local', 'utf8').split('\n')
    .filter((l) => l.includes('=') && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf('=')), l.slice(l.indexOf('=') + 1).replace(/^"|"$/g, '').replace(/\\n$/, '')]),
)
const sb = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } })
const [base, report] = process.argv.slice(2)
const stamp = Date.now()
const email = `arfasyrf+gpe2e${stamp}@gmail.com`
const password = `E2e!${stamp}`
const code = `E2E${stamp}`
const must = (r) => {
  if (r.error) throw r.error
  return r.data
}
const user = must(await sb.auth.admin.createUser({ email, password, email_confirm: true })).user
const b = await chromium.launch()
try {
  must(await sb.from('promo_codes').insert({ code, max_uses: 1, duration_days: 1, note: 'e2e' }))
  const p = await b.newPage({ viewport: { width: 390, height: 844 } })
  const errs = []
  p.on('pageerror', (e) => errs.push(e.message))
  const step = async (n) => {
    await p.screenshot({ path: `${process.env.TMPDIR}/e2e_${n}.png`, fullPage: true })
    console.log('ok', n)
  }
  await p.goto(base + '/app?mode=login')
  await p.fill('#email', email)
  await p.fill('#password', password)
  await p.click('form button[type=submit]')
  await p.getByText('Get your first result').waitFor()
  await step('1start')
  await p.goto(base + '/app/import')
  await p.getByRole('link', { name: 'Have a promo code?' }).waitFor()
  await step('2locked')
  await p.goto(base + '/app')
  await p.getByLabel('Promo code').fill(code)
  await p.getByRole('button', { name: 'Activate' }).click()
  await p.getByText('Your access is active').waitFor()
  await step('3unlocked')
  await p.getByRole('link', { name: 'Import MT5 report' }).click()
  await p.setInputFiles('input[type=file]', report)
  await p.getByRole('button', { name: 'Import now' }).click()
  await p.getByText('Successfully imported').waitFor()
  console.log(await p.locator('.form-ok').innerText())
  await step('4imported')
  await p.goto(base + '/app')
  await p.getByText('Net P&L').first().waitFor()
  await step('5dashboard')
  console.log('page errors:', errs)
} finally {
  await b.close()
  await sb.from('trades').delete().eq('user_id', user.id)
  await sb.from('promo_redemptions').delete().eq('user_id', user.id)
  await sb.from('subscriptions').delete().eq('user_id', user.id)
  await sb.from('promo_codes').delete().eq('code', code)
  must(await sb.auth.admin.deleteUser(user.id))
  console.log('cleaned')
}
