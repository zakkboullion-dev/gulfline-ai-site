import { NextRequest, NextResponse } from 'next/server'
import { emailLead } from '@/lib/lead-email'
import { rateLimit, getIP } from '@/lib/rate-limit'

// Allowed fields — whitelist only, nothing else passes through
const ALLOWED_FIELDS = ['timestamp', 'submissionId', 'name', 'email', 'phone', 'businessName', 'location', 'industry', 'service', 'message', 'source', 'form', 'onlineNow']

// The /free-website claim page posts here too, with form: 'free-website'. Its rules
// differ: business name and phone are required, email is optional, and the email
// subject starts "Free website claim:" so these leads stand out in the inbox.
const ONLINE_NOW_CHOICES = ['No website', 'Facebook page only', 'A website that needs work', 'Not sure']
const MAX_FIELD_LENGTH = 1000

function sanitizeString(val: unknown, maxLen = MAX_FIELD_LENGTH): string {
  if (typeof val !== 'string') return ''
  return val
    .replace(/<[^>]*>/g, '')        // strip HTML tags
    .replace(/[<>'"]/g, '')          // strip dangerous chars
    .trim()
    .slice(0, maxLen)
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function POST(req: NextRequest) {
  // ── Rate limit: 5 submissions per IP per 10 minutes ──
  const ip = getIP(req)
  const { allowed } = rateLimit(ip, { limit: 5, windowMs: 10 * 60 * 1000 })

  if (!allowed) {
    return NextResponse.json(
      { ok: false, error: 'Too many submissions. Please wait before trying again.' },
      { status: 429, headers: { 'Retry-After': '600' } }
    )
  }

  // ── Origin check ──
  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  const isValidOrigin =
    origin.includes('gulflineai.com') ||
    referer.includes('gulflineai.com') ||
    process.env.NODE_ENV === 'development'

  if (!isValidOrigin) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  // ── Check content type ──
  const contentType = req.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  // ── Parse body ──
  let body: any
  try {
    const rawBody = await req.text()
    // Reject oversized payloads (50KB max)
    if (rawBody.length > 50000) {
      return NextResponse.json({ ok: false, error: 'Request too large' }, { status: 413 })
    }
    body = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  // ── Honeypot check ──
  if (body.website_url) {
    // Bot filled the honeypot — silently accept but don't forward
    return NextResponse.json({ ok: true })
  }

  // ── Validate required fields ──
  const isClaim = body.form === 'free-website'
  const name = sanitizeString(body.name)
  const email = sanitizeString(body.email, 200)
  const phone = sanitizeString(body.phone, 30)

  if (!name || name.length < 2) {
    return NextResponse.json({ ok: false, error: 'Name is required' }, { status: 400 })
  }
  if (isClaim) {
    if (sanitizeString(body.businessName).length < 2) {
      return NextResponse.json({ ok: false, error: 'Business name is required' }, { status: 400 })
    }
    if (phone.replace(/\D/g, '').length < 10) {
      return NextResponse.json({ ok: false, error: 'A phone number is required' }, { status: 400 })
    }
    if (email && !validateEmail(email)) {
      return NextResponse.json({ ok: false, error: 'That email address does not look right' }, { status: 400 })
    }
  } else if (!email || !validateEmail(email)) {
    return NextResponse.json({ ok: false, error: 'Valid email is required' }, { status: 400 })
  }
  const onlineNow = ONLINE_NOW_CHOICES.includes(body.onlineNow) ? String(body.onlineNow) : ''

  // ── Build clean whitelist-only payload ──
  const cleanPayload = {
    timestamp: new Date().toISOString(),
    submissionId: Math.random().toString(36).slice(2, 10).toUpperCase(),
    name,
    email,
    phone,
    businessName: sanitizeString(body.businessName),
    location: sanitizeString(body.location, 200),
    industry: sanitizeString(body.industry, 100),
    service: sanitizeString(body.service, 200),
    message: sanitizeString(body.message, 2000),
    source: isClaim ? 'gulflineai.com/free-website (Free website claim)' : 'gulflineai.com/contact',
    // Explicit opt-in only: anything but a literal true is a no.
    marketingOptIn: body.marketingOptIn === true,
  }

  // ── 1. Email it to us — the primary destination ──
  // The portal used to be primary, but it's no longer checked day to day, so a
  // lead could land there successfully and never be seen. Email is where we look.
  const emailOk = await emailLead(
    isClaim
      ? `Free website claim: ${cleanPayload.businessName} (${name})`
      : `New lead: ${name}${cleanPayload.businessName ? ` (${cleanPayload.businessName})` : ''}`,
    [
      ...(isClaim ? [['Form', 'Free website claim'] as [string, string]] : []),
      ['Name', name],
      ['Email', email],
      ['Phone', phone],
      ['Business', cleanPayload.businessName],
      ['Location', cleanPayload.location],
      ['Industry', cleanPayload.industry],
      ['Service', cleanPayload.service],
      ['Online now', onlineNow],
      ['Message', cleanPayload.message],
      ['Marketing opt-in', cleanPayload.marketingOptIn ? 'yes' : 'no'],
      ['Source', cleanPayload.source],
      ['Submission', cleanPayload.submissionId],
    ],
    email || undefined,
  )

  // ── 2. The client portal (backup) ──
  // Leads land in call_requests at portal.gulflineai.com/admin/call-requests.
  // Server-to-server, so no CORS.
  const PORTAL_INTAKE_URL =
    process.env.PORTAL_INTAKE_URL || 'https://portal.gulflineai.com/api/public/call-request'

  const contextBits = [
    cleanPayload.service && `Service: ${cleanPayload.service}`,
    cleanPayload.businessName && `Business: ${cleanPayload.businessName}`,
    cleanPayload.location && `Location: ${cleanPayload.location}`,
    cleanPayload.industry && `Industry: ${cleanPayload.industry}`,
    onlineNow && `Online now: ${onlineNow}`,
  ]
    .filter(Boolean)
    .join(' · ')
  const topic = [
    `[${isClaim ? 'gulflineai.com free website claim' : 'gulflineai.com contact'}]${contextBits ? ' ' + contextBits : ''}`,
    cleanPayload.message || '(no message)',
  ]
    .join('\n\n')
    .slice(0, 2000) // portal-side cap (call_requests.topic CHECK)

  let portalOk = false
  // The portal intake was built around an email address (not checked whether it accepts
  // a blank one), so a claim without an email skips it and goes by email/sheet only.
  if (email) try {
    const portalRes = await fetch(PORTAL_INTAKE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // Pass the visitor's IP through so the portal rate-limits real clients,
        // not this server's egress IP.
        'x-forwarded-for': ip,
      },
      body: JSON.stringify({
          name,
          email,
          phone,
          topic,
          companyWebsite: '',
          // Explicit marketing consent, passed straight through. The portal
          // defaults this to false — a missing field is never a yes.
          marketingOptIn: cleanPayload.marketingOptIn === true,
        }),
      // The portal's database pauses when idle. Don't let that hang the form.
      signal: AbortSignal.timeout(5000),
    })
    portalOk = portalRes.ok
    if (!portalOk) console.error('Portal intake failed:', portalRes.status)
  } catch (err) {
    console.error('Portal intake error:', err)
  }

  // ── 3. Google Sheet (backup, only if configured) ──
  const SHEET_URL = process.env.SHEETS_URL
  let sheetOk = false
  if (SHEET_URL) {
    try {
      const sheetRes = await fetch(SHEET_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...cleanPayload, onlineNow }),
        redirect: 'follow',
      })
      // A sheet that answers with an error must not count as delivered.
      sheetOk = sheetRes.ok
      if (!sheetOk) console.error('Sheet forward failed:', sheetRes.status)
    } catch (err) {
      console.error('Sheet forward error:', err)
    }
  }

  if (emailOk || portalOk || sheetOk) {
    return NextResponse.json({ ok: true })
  }
  // Don't expose internal error details
  return NextResponse.json(
    { ok: false, error: 'Submission failed. Please email gulflineai@gmail.com directly.' },
    { status: 500 }
  )
}
