import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { rateLimit, getIP } from '@/lib/rate-limit'
import { extractPrices } from '@/lib/price-memory/extract'
import { buildBook } from '@/lib/price-memory/book'
import { records, shop } from '@/lib/panel-demo/shop'

// Invoice helper demo: one email in, the prices in it out. The page uses it for "read a
// new email". It is told the items already on record, so a price for a known part lines
// up with that part even when the email gives no part number. Nothing is stored.
//
//   ANTHROPIC_API_KEY   Claude API key (console.anthropic.com).

export const maxDuration = 60

const dev = process.env.NODE_ENV === 'development'
let client: Anthropic | null = null

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '')

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return NextResponse.json({ ok: false, error: 'The demo is not switched on yet.' }, { status: 503 })
  client ??= new Anthropic({ apiKey: key, maxRetries: 1, timeout: 55_000 })

  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  if (!(origin.includes('gulflineai.com') || referer.includes('gulflineai.com') || dev)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }
  if (!dev && !rateLimit(`panel-read:${getIP(req)}`, { limit: 15, windowMs: 60 * 60 * 1000 }).allowed) {
    return NextResponse.json({ ok: false, error: 'That is a lot of emails for one hour. Try again later.' }, { status: 429 })
  }

  let body: Record<string, unknown>
  try {
    const raw = await req.text()
    if (raw.length > 40_000) return NextResponse.json({ ok: false, error: 'That email is too long for the demo.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const text = str(body.body, 20_000)
  if (text.trim().length < 20) return NextResponse.json({ ok: false, error: 'Paste the whole email, including the prices.' }, { status: 400 })
  const date = /^\d{4}-\d{2}-\d{2}$/.test(str(body.date, 10)) ? str(body.date, 10) : new Date().toISOString().slice(0, 10)
  const attachments = Array.isArray(body.attachments)
    ? body.attachments.slice(0, 3).map((a) => ({ name: str((a as Record<string, unknown>)?.name, 80), text: str((a as Record<string, unknown>)?.text, 12_000) }))
    : []

  const email = {
    id: str(body.id, 20).replace(/[^\w-]/g, '') || `new${Date.now().toString(36)}`,
    date,
    from: str(body.from, 200) || '(not given)',
    to: str(body.to, 200) || shop.email,
    subject: str(body.subject, 200) || '(no subject)',
    body: text,
    attachments,
  }

  try {
    const book = buildBook(records)
    const known = book.items.map((i) => ({ key: i.key, partNumber: i.partNumber, name: i.name }))
    const found = await extractPrices(client, shop, email, known)
    return NextResponse.json({ ok: true, email, records: found })
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return NextResponse.json({ ok: false, error: 'Busy right now. Try again in a minute.' }, { status: 503 })
    console.error('panel-invoice read-email failed', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err)
    return NextResponse.json({ ok: false, error: 'Could not read that email. Try again.' }, { status: 502 })
  }
}
