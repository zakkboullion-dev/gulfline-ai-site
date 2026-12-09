import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { rateLimit, getIP } from '@/lib/rate-limit'
import { buildBook } from '@/lib/price-memory/book'
import { draftInvoice } from '@/lib/price-memory/draft'
import { itemKey } from '@/lib/price-memory/keys'
import type { PriceRecord } from '@/lib/price-memory/types'
import { records, shop } from '@/lib/panel-demo/shop'

// Invoice helper demo: a job description or pasted PO in, a priced draft invoice out.
// The page may send prices it learned from emails pasted during this visit ("extra");
// they are checked, capped and used for this one draft only.

export const maxDuration = 60

const dev = process.env.NODE_ENV === 'development'
let client: Anthropic | null = null

const KINDS = ['part', 'labor', 'engineering', 'freight', 'fee', 'other'] as const
const DOCS = ['vendor_quote', 'vendor_order', 'customer_quote', 'customer_invoice', 'rate_notice', 'other'] as const

function cleanExtra(raw: unknown): PriceRecord[] {
  if (!Array.isArray(raw)) return []
  const s = (v: unknown, n: number) => (typeof v === 'string' ? v.slice(0, n) : '')
  return raw.slice(0, 60).flatMap((r: Record<string, unknown>, i) => {
    const kind = KINDS.find((k) => k === r?.kind)
    const price = Number(r?.unitPrice)
    const date = s(r?.date, 10)
    if (!kind || !Number.isFinite(price) || price <= 0 || price > 1_000_000 || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return []
    const partNumber = s(r.partNumber, 40) || null
    const name = s(r.name, 80) || 'Item'
    return [{
      id: `x-${i}`,
      emailId: s(r.emailId, 20) || 'new',
      date,
      side: r.side === 'paid' ? 'paid' : 'charged',
      docType: DOCS.find((d) => d === r.docType) ?? 'other',
      docRef: s(r.docRef, 40) || null,
      counterparty: s(r.counterparty, 80) || 'Unknown',
      partyDomain: s(r.partyDomain, 80).toLowerCase() || null,
      job: s(r.job, 120) || null,
      billTo: s(r.billTo, 300) || null,
      kind,
      partNumber,
      name,
      description: s(r.description, 160),
      qty: Number.isFinite(Number(r.qty)) && r.qty !== null ? Number(r.qty) : null,
      unit: s(r.unit, 12) || 'ea',
      unitPrice: Math.round(price * 100) / 100,
      key: itemKey(kind, partNumber, name),
    } satisfies PriceRecord]
  })
}

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return NextResponse.json({ ok: false, error: 'The demo is not switched on yet.' }, { status: 503 })
  client ??= new Anthropic({ apiKey: key, maxRetries: 1, timeout: 55_000 })

  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  if (!(origin.includes('gulflineai.com') || referer.includes('gulflineai.com') || dev)) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }
  if (!dev && !rateLimit(`panel-draft:${getIP(req)}`, { limit: 20, windowMs: 60 * 60 * 1000 }).allowed) {
    return NextResponse.json({ ok: false, error: 'That is a lot of drafts for one hour. Try again later.' }, { status: 429 })
  }

  let body: { text?: unknown; extra?: unknown }
  try {
    const raw = await req.text()
    if (raw.length > 80_000) return NextResponse.json({ ok: false, error: 'That is too long for the demo.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }
  const text = typeof body.text === 'string' ? body.text.slice(0, 8000).trim() : ''
  if (text.length < 10) return NextResponse.json({ ok: false, error: 'Describe the job, or paste the customer PO.' }, { status: 400 })

  const book = buildBook([...records, ...cleanExtra(body.extra)])
  const started = Date.now()
  try {
    const draft = await draftInvoice(client, shop.name, book, text)
    return NextResponse.json({ ok: true, draft, seconds: Math.round((Date.now() - started) / 100) / 10 })
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) return NextResponse.json({ ok: false, error: 'Busy right now. Try again in a minute.' }, { status: 503 })
    console.error('panel-invoice draft failed', err instanceof Anthropic.APIError ? `${err.status} ${err.message}` : err)
    return NextResponse.json({ ok: false, error: 'The draft could not be made. Try again.' }, { status: 502 })
  }
}
