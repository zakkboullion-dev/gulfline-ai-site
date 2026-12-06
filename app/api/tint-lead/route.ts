import { NextRequest, NextResponse } from 'next/server'
import { emailLead } from '@/lib/lead-email'
import { rateLimit, getIP } from '@/lib/rate-limit'
import { getShop, shadeLabel } from '@/lib/tint'

// Quote request from a tint preview page. For the demo it lands in the Gulfline inbox
// (LEAD_EMAIL_TO); when a shop goes live, point it at the shop.

function clean(val: unknown, max = 200): string {
  if (typeof val !== 'string') return ''
  return val.replace(/<[^>]*>/g, '').replace(/[<>'"]/g, '').trim().slice(0, max)
}

export async function POST(req: NextRequest) {
  const { allowed } = rateLimit(`tint-lead:${getIP(req)}`, { limit: 5, windowMs: 10 * 60 * 1000 })
  if (!allowed) return NextResponse.json({ ok: false, error: 'Too many requests. Please call the shop.' }, { status: 429 })

  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  if (!(origin.includes('gulflineai.com') || referer.includes('gulflineai.com') || process.env.NODE_ENV === 'development')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  let body: Record<string, unknown>
  try {
    const raw = await req.text()
    if (raw.length > 5000) return NextResponse.json({ ok: false, error: 'Request too large' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  if (body.website_url) return NextResponse.json({ ok: true }) // honeypot

  const shop = getShop(clean(body.shop, 60))
  const name = clean(body.name, 100)
  const phone = clean(body.phone, 30)
  const vehicle = clean(body.vehicle, 120)
  const shade = Number(body.shade)
  if (!shop) return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  if (!name || phone.replace(/\D/g, '').length < 10) {
    return NextResponse.json({ ok: false, error: 'Please add your name and a phone number.' }, { status: 400 })
  }

  const sent = await emailLead(
    `${shop.name} tint preview: ${name}${vehicle ? `, ${vehicle}` : ''}`,
    [
      ['Shop', shop.name],
      ['Name', name],
      ['Phone', phone],
      ['Vehicle', vehicle],
      ['Shade they liked', shop.shades.includes(shade) ? shadeLabel(shade) : 'not picked'],
      ['Source', 'AI tint preview page'],
    ],
  )
  if (!sent) {
    console.error('tint-lead: email not sent', { shop: shop.slug, name, phone })
    return NextResponse.json({ ok: false, error: `That did not send. Please call ${shop.phone}.` }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}
