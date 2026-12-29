// MT5 Excel report parser — parses the XLSX trade history report into Trade-like rows.
// We keep this dependency-light: no npm libs, parse the raw XLSX zip ourselves.

import type { Direction, Trade } from './types'

export interface ParsedMt5Row {
  trade_date: string // YYYY-MM-DD
  open_time: string // HH:MM
  direction: Direction
  volume: number
  entry_price: number
  exit_price: number
  profit: number
  commission: number
  swap: number
}

/** Find the worksheet XML inside an XLSX (zip) file. */
function decodeXml(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
}

/** "A" -> 0, "M" -> 12, "AA" -> 26. */
function colIndex(ref: string): number {
  let n = 0
  for (const ch of ref) n = n * 26 + ch.charCodeAt(0) - 64
  return n - 1
}

/** Text of a shared/inline string, including rich text split over several <t>. */
function textOf(xml: string): string {
  return decodeXml(Array.from(xml.matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g), (m) => m[1]).join(''))
}

/** Parse a worksheet XML into a 2D string grid. Cells are placed by their
 *  reference, so blank/self-closing cells don't shift the columns. */
function parseSheet(xml: string, sharedStrings: string[] | null): string[][] {
  const grid: string[][] = []
  for (const [, rowXml] of xml.matchAll(/<row\b[^>]*?(?<!\/)>([\s\S]*?)<\/row>/g)) {
    const row: string[] = []
    let next = 0
    for (const [, attrs, body = ''] of rowXml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = /\br="([A-Z]+)\d+"/.exec(attrs)
      const i = ref ? colIndex(ref[1]) : next
      next = i + 1
      const t = /\bt="(\w+)"/.exec(attrs)?.[1] ?? 'n'
      const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? ''
      if (t === 's') row[i] = sharedStrings?.[Number(v)] ?? ''
      else if (t === 'inlineStr') row[i] = textOf(body)
      else row[i] = decodeXml(v)
    }
    grid.push(Array.from(row, (c) => c ?? ''))
  }
  return grid
}

/** MT5 HTML/Excel report may use either a datetime column or "Open Time" / "Close Time". */
function parseMt5Date(v: string, fallbackYear = 2026): string | null {
  if (!v) return null
  // Excel serial number
  if (/^\d+(\.\d+)?$/.test(v)) {
    const n = Number(v)
    if (n > 20000 && n < 60000) {
      const d = new Date(Math.round((n - 25569) * 86400 * 1000))
      if (!Number.isNaN(d.getTime())) {
        return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`
      }
    }
    return null
  }
  // "2026.08.31 02:55" or "2026-08-31 02:55" or "08.31 02:55"
  const m = /(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(v)
  if (m) {
    return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`
  }
  const m2 = /(\d{1,2})[.\-/](\d{1,2})[ T](\d{1,2}):(\d{2})/.exec(v)
  if (m2) {
    return `${fallbackYear}-${m2[1].padStart(2, '0')}-${m2[2].padStart(2, '0')}`
  }
  return null
}

function parseTime(v: string): string {
  if (!v) return '00:00'
  const m = /(\d{1,2}):(\d{2})/.exec(v)
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : '00:00'
}

function toNum(v: string): number {
  if (!v) return 0
  const n = Number(String(v).replace(/[^0-9.-]/g, ''))
  return Number.isFinite(n) ? n : 0
}

/** Detect the trade table header and map columns. A real MT5 report names both
 *  open and close columns just "Time" and "Price", so the 1st is open, 2nd close. */
function detectColumns(header: string[]): Record<string, number> | null {
  const map: Record<string, number> = {}
  const set = (k: string, i: number) => {
    if (map[k] === undefined) map[k] = i
  }
  header.forEach((h, i) => {
    const key = h.toLowerCase().trim()
    if (key.includes('open time')) set('openTime', i)
    else if (key.includes('close time')) set('closeTime', i)
    else if (key === 'time') set(map.openTime === undefined ? 'openTime' : 'closeTime', i)
    if (key.includes('price open') || key === 'open price') set('openPrice', i)
    else if (key.includes('price close') || key === 'close price') set('closePrice', i)
    else if (key === 'price') set(map.openPrice === undefined ? 'openPrice' : 'closePrice', i)
    if (key === 'type' || key === 'direction') set('type', i)
    if (key.includes('volume') || key === 'size') set('volume', i)
    if (key.includes('profit')) set('profit', i)
    if (key.includes('commission')) set('commission', i)
    if (key.includes('swap')) set('swap', i)
  })
  const required = ['openTime', 'closeTime', 'type', 'volume', 'openPrice', 'closePrice', 'profit']
  return required.every((k) => map[k] !== undefined) ? map : null
}

function sessionFor(hh: number): string {
  if (hh < 8) return 'Tokyo (Tok)'
  if (hh < 12) return 'London (Lon)'
  return 'New York (NY)'
}

function pips(dir: Direction, entry: number, exit: number): number {
  const raw = dir === 'BUY' ? exit - entry : entry - exit
  // XAUUSD: 0.10 price = 1 pip.
  return Math.round(raw * 100) / 10
}

/** Main entry: parse an MT5 Excel report File into rows ready for insert. */
export async function parseMt5Excel(
  file: File,
  accountName: string,
  fallbackYear = 2026
): Promise<Omit<Trade, 'id' | 'created_at' | 'user_id'>[]> {
  const zip = await import('fflate')
  const buf = new Uint8Array(await file.arrayBuffer())
  const files = zip.unzipSync(buf)
  // MT5 writes the XML parts as UTF-16 (with BOM); Excel re-saves them as UTF-8.
  const utf8 = {
    decode: (b: Uint8Array) =>
      new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'utf-8').decode(b),
  }

  // shared strings
  let sharedStrings: string[] | null = null
  const ssKey = Object.keys(files).find((k) => k === 'xl/sharedStrings.xml')
  if (ssKey) {
    const ssXml = utf8.decode(files[ssKey])
    sharedStrings = []
    const siRe = /<si>([\s\S]*?)<\/si>/g
    let sm: RegExpExecArray | null
    while ((sm = siRe.exec(ssXml))) {
      sharedStrings.push(textOf(sm[1]))
    }
  }

  const sheetKeys = Object.keys(files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k))
  let out: Omit<Trade, 'id' | 'created_at' | 'user_id'>[] = []

  for (const key of sheetKeys) {
    const xml = utf8.decode(files[key])
    const grid = parseSheet(xml, sharedStrings)
    // Find header index first
    let headerIdx = -1
    let colMap: Record<string, number> | null = null
    for (let i = 0; i < grid.length; i++) {
      const c = detectColumns(grid[i])
      if (c) {
        headerIdx = i
        colMap = c
        break
      }
    }
    if (headerIdx < 0 || !colMap) continue
    for (let i = headerIdx + 1; i < grid.length; i++) {
      const row = grid[i]
      const g = (k: keyof typeof colMap) => {
        const idx = colMap![k as string]
        return idx !== undefined ? (row[idx] ?? '') : ''
      }
      const typeRaw = g('type').toLowerCase().trim()
      // The "Orders"/"Deals" tables follow the closed positions; stop there.
      if (/^(orders|deals)$/i.test((row[0] ?? '').trim())) break
      // Skip balance/credit lines and summary rows.
      if (!/^(buy|sell)$/.test(typeRaw) || !parseMt5Date(g('closeTime'), fallbackYear)) continue
      const direction: Direction = typeRaw.includes('buy') ? 'BUY' : 'SELL'
      const openTime = parseMt5Date(g('openTime'), fallbackYear)
      if (!openTime) continue
      const volume = toNum(g('volume').split('/')[0])
      if (volume === 0) continue
      out.push({
        trade_date: openTime,
        account: accountName,
        session: sessionFor(parseInt(parseTime(g('openTime')).split(':')[0], 10)),
        setup: 'Others',
        direction,
        entry_price: toNum(g('openPrice')),
        exit_price: toNum(g('closePrice')),
        volume,
        pips: pips(direction, toNum(g('openPrice')), toNum(g('closePrice'))),
        profit_loss: Math.round((toNum(g('profit')) + toNum(g('commission')) + toNum(g('swap'))) * 100) / 100,
        emotion: '',
        notes: '',
        volatility: 'Normal',
      })
    }
  }
  return out
}
