import { NextRequest, NextResponse } from 'next/server'
import { rateLimit, getIP } from '@/lib/rate-limit'
import { getShop, tintPrompt } from '@/lib/tint'

// One car photo + one shade in, one edited photo out. Photos are never stored.
//
//   GEMINI_API_KEY      Gulfline's own Google AI key. Never DHDO's.
//   GEMINI_IMAGE_MODEL  optional override of MODEL below.
//
// Uses Google's Interactions endpoint (the documented route for image editing as of
// Dec 2026). The response is read defensively because its exact field names were not
// confirmed from the docs; see findImage.

export const maxDuration = 60

const MODEL = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-2.1'
const ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const MAX_IMAGE_CHARS = 4_000_000 // base64; the browser shrinks photos well under this
const TYPES = ['image/jpeg', 'image/png', 'image/webp']
const RATIOS = ['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9']

function nearestRatio(w: number, h: number) {
  if (!(w > 0 && h > 0)) return undefined
  const target = w / h
  let best = RATIOS[0]
  for (const r of RATIOS) {
    const [a, b] = r.split(':').map(Number)
    if (Math.abs(a / b - target) < Math.abs(Number(best.split(':')[0]) / Number(best.split(':')[1]) - target)) best = r
  }
  return best
}

// Walks the response for the first image part, whatever the casing: Interactions
// returns { type: 'image', data }, generateContent returns { inlineData: { data, mimeType } }.
function findImage(node: unknown, depth = 0): { data: string; mime: string } | null {
  if (!node || typeof node !== 'object' || depth > 12) return null
  const o = node as Record<string, unknown>
  const inline = (o.inline_data || o.inlineData) as Record<string, unknown> | undefined
  if (inline && typeof inline.data === 'string') {
    return { data: inline.data, mime: String(inline.mime_type || inline.mimeType || 'image/png') }
  }
  if (o.type === 'image' && typeof o.data === 'string' && o.data.length > 100) {
    return { data: o.data, mime: String(o.mime_type || o.mimeType || 'image/png') }
  }
  for (const v of Object.values(o)) {
    const found = findImage(v, depth + 1)
    if (found) return found
  }
  return null
}

async function callModel(key: string, image: string, mime: string, shade: number, ratio?: string) {
  const body: Record<string, unknown> = {
    model: MODEL,
    input: [
      { type: 'text', text: tintPrompt(shade) },
      { type: 'image', mime_type: mime, data: image },
    ],
  }
  if (ratio) body.response_format = { type: 'image', mime_type: 'image/jpeg', aspect_ratio: ratio, image_size: '1K' }
  return fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': key, 'Api-Revision': '2026-05-20' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(55_000),
  })
}

export async function POST(req: NextRequest) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return NextResponse.json({ ok: false, error: 'Preview is not switched on yet.' }, { status: 503 })

  // A full set is 5 shades; this allows about two cars plus retries per visitor per hour.
  const { allowed } = rateLimit(`tint:${getIP(req)}`, { limit: 14, windowMs: 60 * 60 * 1000 })
  if (!allowed) {
    return NextResponse.json({ ok: false, error: 'You have made a lot of previews. Try again in an hour, or call the shop.' }, { status: 429 })
  }

  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  if (!(origin.includes('gulflineai.com') || referer.includes('gulflineai.com') || process.env.NODE_ENV === 'development')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  let body: { shop?: unknown; shade?: unknown; image?: unknown; mime?: unknown; width?: unknown; height?: unknown }
  try {
    const raw = await req.text()
    if (raw.length > MAX_IMAGE_CHARS + 2000) return NextResponse.json({ ok: false, error: 'That photo is too large.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const shop = getShop(String(body.shop ?? ''))
  const shade = Number(body.shade)
  const mime = String(body.mime ?? '')
  const image = typeof body.image === 'string' ? body.image : ''
  if (!shop || !shop.shades.includes(shade)) return NextResponse.json({ ok: false, error: 'Unknown shade.' }, { status: 400 })
  if (!TYPES.includes(mime) || !image || image.length > MAX_IMAGE_CHARS || !/^[A-Za-z0-9+/=]+$/.test(image.slice(0, 200))) {
    return NextResponse.json({ ok: false, error: 'Please use a JPG or PNG photo.' }, { status: 400 })
  }

  const ratio = nearestRatio(Number(body.width), Number(body.height))
  try {
    let res = await callModel(key, image, mime, shade, ratio)
    // If the output settings are rejected, try once with the model's defaults.
    if (res.status === 400 && ratio) res = await callModel(key, image, mime, shade)
    if (!res.ok) {
      console.error('tint-preview model error', res.status, (await res.text()).slice(0, 800))
      return NextResponse.json({ ok: false, error: 'The preview could not be made. Try again.' }, { status: 502 })
    }
    const json = await res.json()
    const out = findImage(json)
    if (!out) {
      console.error('tint-preview: no image in response', JSON.stringify(json).slice(0, 800))
      return NextResponse.json({ ok: false, error: 'The preview could not be made. Try a clearer photo of the whole vehicle.' }, { status: 502 })
    }
    return NextResponse.json({ ok: true, image: `data:${out.mime};base64,${out.data}` })
  } catch (err) {
    console.error('tint-preview failed', err)
    return NextResponse.json({ ok: false, error: 'The preview took too long. Try again.' }, { status: 504 })
  }
}
