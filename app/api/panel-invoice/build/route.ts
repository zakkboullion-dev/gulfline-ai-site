import { NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { learnFromEmails } from '@/lib/price-memory/learn'
import { emails, shop } from '@/lib/panel-demo/shop'

// Development only: reads the whole sample inbox (lib/panel-demo/emails.json) and returns
// the price records, for scripts/panel-demo/build-price-book.mjs to save. Not served in
// production, so nobody can run up the Claude bill by calling it.

export const maxDuration = 300

export async function POST() {
  if (process.env.NODE_ENV !== 'development') return new NextResponse('Not Found', { status: 404 })
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return NextResponse.json({ ok: false, error: 'ANTHROPIC_API_KEY is not set' }, { status: 503 })
  const client = new Anthropic({ apiKey: key, maxRetries: 2, timeout: 120_000 })

  const started = Date.now()
  const log: string[] = []
  const records = await learnFromEmails(client, shop, emails, (e, n) => log.push(`${e.id} ${e.subject.slice(0, 50).padEnd(50)} ${n} prices`))
  return NextResponse.json({ ok: true, seconds: Math.round((Date.now() - started) / 1000), log, records })
}
