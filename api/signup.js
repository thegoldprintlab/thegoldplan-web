// /api/signup — TUTUP (410 Gone).
//
// Kenapa fail ini masih ada tetapi tidak berfungsi:
//   Ia dulunya "paip cipta akaun" awam yang memegang service_role key dan
//   mencipta user dengan `email_confirm: true`. Sesiapa yang tahu URL boleh
//   mendaftar akaun tanpa pernah mengesahkan emel (dosa #11/#19 dalam audit).
//
// SMTP custom Supabase kini HIDUP (smtp.gmail.com, disahkan Dis 2026) dan
// VITE_REQUIRE_EMAIL_VERIFICATION=true di Vercel, jadi frontend guna
// sb.auth.signUp() asli dan emel pengesahan sebenar dihantar.
//
// Kenapa fail tidak dipadam: kalau flag itu diturunkan semula (SMTP rosak,
// kuota habis), kita mahu ia gagal LOUD dengan 410 dalam log, bukan senyap
// mencipta akaun tanpa pengesahan emel.
//
// Kalau perlu hidupkan semula: jangan pulangkan versi lama tanpa pengesahan
// emel. Guna Supabase Auth asli sahaja.

export default function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  console.warn(
    '[signup] cubaan guna endpoint lama yang dah ditutup dari',
    String(req.headers['x-forwarded-for'] || 'tidak-diketahui').split(',')[0].trim()
  )
  return res.status(410).json({
    error: 'This endpoint has been retired. Please sign up through the app.',
  })
}
