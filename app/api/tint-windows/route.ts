import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import * as z from 'zod/v4'
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod'
import { rateLimit, getIP } from '@/lib/rate-limit'

// One car photo in, the outline of each side and rear window out. The page then
// darkens those outlines itself, so one Claude call covers every shade and the car in
// the photo is never redrawn. Photos are not stored.
//
//   ANTHROPIC_API_KEY   Claude API key (console.anthropic.com).
//
// Coordinates come back on a 0-1000 scale of the photo's width and height, so they do
// not depend on the size Claude sees the image at.

export const maxDuration = 60

const MAX_IMAGE_CHARS = 4_000_000
const TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const

const Windows = z.object({
  vehicle_found: z.boolean(),
  windows: z.array(
    z.object({
      label: z.string(),
      points: z.array(z.object({ x: z.number(), y: z.number() })),
    }),
  ),
})

const PROMPT = `You are marking up a customer's photo for a window tint shop. The shop will darken the glass you outline to show what tint would look like.

Outline every side window and the rear window (back glass) of the main vehicle that is visible in the photo. Also include small quarter windows and the rear door glass. Do not outline the front windshield, the sunroof, mirrors, lights, or windows of other vehicles.

For each window, trace the visible edge of the glass itself, just inside the rubber seal or trim, as a polygon of 4 to 16 points in order around the edge. Follow curves with more points. Where a door pillar splits the glass, outline each piece separately.

The side mirror usually sits in front of the lower front corner of the front window. Keep the mirror outside the outline: trace around it, so only glass is inside. Anything inside an outline gets darkened, so when you are unsure where an edge is, keep the point slightly inside the glass rather than on the paint, trim or mirror.

Coordinates use a 0 to 1000 scale: x=0 is the photo's left edge and x=1000 its right edge; y=0 is the top edge and y=1000 the bottom edge.

If there is no vehicle, or no side or rear glass is visible, set vehicle_found accordingly and return an empty windows list.`

let client: Anthropic | null = null

export async function POST(req: NextRequest) {
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return NextResponse.json({ ok: false, error: 'Preview is not switched on yet.' }, { status: 503 })
  client ??= new Anthropic({ apiKey: key, maxRetries: 1, timeout: 55_000 })

  const { allowed } = rateLimit(`tint-windows:${getIP(req)}`, { limit: 8, windowMs: 60 * 60 * 1000 })
  if (!allowed) {
    return NextResponse.json({ ok: false, error: 'You have made a lot of previews. Try again in an hour, or call the shop.' }, { status: 429 })
  }

  const origin = req.headers.get('origin') || ''
  const referer = req.headers.get('referer') || ''
  if (!(origin.includes('gulflineai.com') || referer.includes('gulflineai.com') || process.env.NODE_ENV === 'development')) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  let body: { image?: unknown; mime?: unknown }
  try {
    const raw = await req.text()
    if (raw.length > MAX_IMAGE_CHARS + 2000) return NextResponse.json({ ok: false, error: 'That photo is too large.' }, { status: 413 })
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request' }, { status: 400 })
  }

  const mime = String(body.mime ?? '') as (typeof TYPES)[number]
  const image = typeof body.image === 'string' ? body.image : ''
  if (!TYPES.includes(mime) || !image || image.length > MAX_IMAGE_CHARS || !/^[A-Za-z0-9+/=]+$/.test(image.slice(0, 200))) {
    return NextResponse.json({ ok: false, error: 'Please use a JPG or PNG photo.' }, { status: 400 })
  }

  try {
    const response = await client.beta.messages.parse({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      // If Claude Opus 5.5 declines, the API retries on its own pick of fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      output_config: { effort: 'high', format: betaZodOutputFormat(Windows) },
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mime, data: image } },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    })

    if (response.stop_reason === 'refusal' || !response.parsed_output) {
      console.error('tint-windows: no result', response.stop_reason)
      return NextResponse.json({ ok: false, error: 'The preview could not be made. Try another photo.' }, { status: 502 })
    }

    const clamp = (n: number) => Math.min(1, Math.max(0, n / 1000))
    const windows = response.parsed_output.windows
      .map((w) => ({ label: w.label.slice(0, 40), points: w.points.slice(0, 40).map((p) => [clamp(p.x), clamp(p.y)] as [number, number]) }))
      .filter((w) => w.points.length >= 3)

    if (!windows.length) {
      return NextResponse.json({ ok: false, error: 'No side windows found. Try a photo of the side of the vehicle.' }, { status: 422 })
    }
    return NextResponse.json({ ok: true, windows })
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ ok: false, error: 'Previews are busy right now. Try again in a minute.' }, { status: 503 })
    }
    if (err instanceof Anthropic.APIError) {
      console.error('tint-windows API error', err.status, err.message)
      return NextResponse.json({ ok: false, error: 'The preview could not be made. Try again.' }, { status: 502 })
    }
    console.error('tint-windows failed', err)
    return NextResponse.json({ ok: false, error: 'The preview took too long. Try again.' }, { status: 504 })
  }
}
