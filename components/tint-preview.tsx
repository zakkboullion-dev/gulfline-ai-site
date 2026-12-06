'use client'

import { useRef, useState } from 'react'
import type { TintShop } from '@/lib/tint'
import s from './tint-preview.module.css'

type Result = { state: 'loading' } | { state: 'done'; src: string } | { state: 'error'; message: string }
type Photo = { src: string; data: string; width: number; height: number }

const MAX_SIDE = 1536

// Shrinks the photo in the browser so the upload stays small (Vercel caps requests at
// 4.5 MB) and EXIF rotation is baked in.
async function loadPhoto(file: File): Promise<Photo> {
  const url = URL.createObjectURL(file)
  try {
    const img = new Image()
    img.src = url
    await img.decode()
    const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight))
    const width = Math.round(img.naturalWidth * scale)
    const height = Math.round(img.naturalHeight * scale)
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    canvas.getContext('2d')!.drawImage(img, 0, 0, width, height)
    const src = canvas.toDataURL('image/jpeg', 0.88)
    return { src, data: src.split(',')[1], width, height }
  } finally {
    URL.revokeObjectURL(url)
  }
}

type TintWindow = { label: string; points: [number, number][] }

// How dark a shade looks, as the opacity of near-black laid over the glass. Lower
// percent lets less light through, so it is darker. Not a physical model, a visual one.
function tintOpacity(shade: number) {
  return Math.min(0.92, Math.max(0.2, 0.95 - (1.14 * shade) / 100))
}

// Photo with the traced windows darkened to one shade, edges softened by a pixel or two.
function renderShade(img: HTMLImageElement, windows: TintWindow[], shade: number) {
  const w = img.naturalWidth
  const h = img.naturalHeight
  const make = () => {
    const c = document.createElement('canvas')
    c.width = w
    c.height = h
    return [c, c.getContext('2d')!] as const
  }
  const [mask, m] = make()
  m.fillStyle = '#fff'
  for (const win of windows) {
    m.beginPath()
    win.points.forEach(([x, y], i) => (i ? m.lineTo(x * w, y * h) : m.moveTo(x * w, y * h)))
    m.closePath()
    m.fill()
  }
  const [tint, t] = make()
  t.fillStyle = `rgba(6, 8, 10, ${tintOpacity(shade)})`
  t.fillRect(0, 0, w, h)
  t.globalCompositeOperation = 'destination-in'
  t.filter = `blur(${Math.max(1, Math.round(w / 900))}px)`
  t.drawImage(mask, 0, 0)
  const [out, o] = make()
  o.drawImage(img, 0, 0)
  o.drawImage(tint, 0, 0)
  return out.toDataURL('image/jpeg', 0.9)
}

export function TintPreview({ shop }: { shop: TintShop }) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [photo, setPhoto] = useState<Photo | null>(null)
  const [photoError, setPhotoError] = useState('')
  const [results, setResults] = useState<Record<number, Result>>({})
  const [shade, setShade] = useState(shop.shades[Math.floor(shop.shades.length / 2)])
  const [pos, setPos] = useState(50)
  const runId = useRef(0)

  const [form, setForm] = useState({ name: '', phone: '', vehicle: '', website_url: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)
  const [formError, setFormError] = useState('')

  // One request finds the windows (Claude traces them); every shade is then drawn here
  // in the browser, so switching shades is instant and the car itself is never redrawn.
  async function makeAll(p: Photo, id: number) {
    const all = (r: Result) => Object.fromEntries(shop.shades.map((v) => [v, r]))
    setResults(all({ state: 'loading' }))
    let windows: TintWindow[] | null = null
    let message = 'Could not find the windows.'
    try {
      const res = await fetch('/api/tint-windows', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ image: p.data, mime: 'image/jpeg' }),
      })
      const json = await res.json().catch(() => null)
      if (json?.ok) windows = json.windows
      else message = json?.error || message
    } catch {
      message = 'Connection lost.'
    }
    if (runId.current !== id) return
    if (!windows) {
      setResults(all({ state: 'error', message }))
      return
    }
    const img = new Image()
    img.src = p.src
    await img.decode()
    if (runId.current !== id) return
    setResults(Object.fromEntries(shop.shades.map((v) => [v, { state: 'done', src: renderShade(img, windows!, v) }])))
  }

  async function onFile(file: File | undefined) {
    if (!file) return
    setPhotoError('')
    let p: Photo
    try {
      p = await loadPhoto(file)
    } catch {
      setPhotoError('That photo could not be opened. Try a JPG or PNG, or take a new photo.')
      return
    }
    const id = ++runId.current
    setPhoto(p)
    setResults({})
    setPos(50)
    makeAll(p, id)
  }

  function reset() {
    runId.current++
    setPhoto(null)
    setResults({})
    if (fileRef.current) fileRef.current.value = ''
  }

  async function sendQuote(e: React.FormEvent) {
    e.preventDefault()
    setFormError('')
    if (!form.name.trim() || form.phone.replace(/\D/g, '').length < 10) {
      setFormError('Please add your name and a 10-digit phone number.')
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/tint-lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...form, shop: shop.slug, shade }),
      })
      const json = await res.json().catch(() => null)
      if (json?.ok) setSent(true)
      else setFormError(json?.error || `That did not send. Please call ${shop.phone}.`)
    } catch {
      setFormError(`That did not send. Please call ${shop.phone}.`)
    } finally {
      setSending(false)
    }
  }

  const current = results[shade]
  const tel = `tel:+1${shop.phone.replace(/\D/g, '')}`

  return (
    <div className={s.page} style={{ ['--accent' as string]: shop.accent }}>
      <div className={s.wrap}>
        <header className={s.top}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={shop.logo} alt={shop.name} className={s.logo} />
          <a href={tel} className={s.call}>Call {shop.phone}</a>
        </header>

        <section className={s.hero}>
          <h1 className={s.h1}>See your own car with tint before you book.</h1>
          <p className={s.lede}>Upload a photo of your vehicle and compare every shade we install, from light 50% to 5% limo.</p>
        </section>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className={s.hidden}
          onChange={(e) => onFile(e.target.files?.[0])}
        />

        {!photo && (
          <div className={s.uploadBox}>
            <button type="button" className={s.primary} onClick={() => fileRef.current?.click()}>
              Upload or take a photo
            </button>
            <ul className={s.tips}>
              <li>Stand back so the whole side of the vehicle is in the shot.</li>
              <li>Daylight works best. Avoid heavy glare on the windows.</li>
            </ul>
            {photoError && <p className={s.error}>{photoError}</p>}
          </div>
        )}

        {photo && (
          <>
            <div className={s.stage} style={{ aspectRatio: `${photo.width} / ${photo.height}` }}>
              {current?.state === 'done' ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={current.src} alt={`Your vehicle with ${shade}% tint`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div className={s.over} style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.src} alt="Your vehicle as it is now" />
                  </div>
                  <span className={s.tag} style={{ left: 10 }}>Now</span>
                  <span className={s.tag} style={{ right: 10 }}>{shade}% tint</span>
                  <div className={s.divider} style={{ left: `${pos}%` }}>
                    <span className={s.knob}>⇆</span>
                  </div>
                  <input
                    className={s.range}
                    type="range"
                    min={0}
                    max={100}
                    value={pos}
                    onChange={(e) => setPos(Number(e.target.value))}
                    aria-label="Drag to compare before and after"
                  />
                </>
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.src} alt="Your vehicle" />
                  <div className={s.busy}>
                    {current?.state === 'error' ? (
                      <div>
                        <p style={{ margin: '0 0 12px' }}>{current.message}</p>
                        <button type="button" className={s.secondary} onClick={() => makeAll(photo, runId.current)}>
                          Try again
                        </button>
                      </div>
                    ) : (
                      <span>Finding your windows… about 15 seconds</span>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className={s.shades} role="radiogroup" aria-label="Tint shade">
              {shop.shades.map((v) => {
                const r = results[v]
                return (
                  <button
                    key={v}
                    type="button"
                    role="radio"
                    aria-checked={v === shade}
                    className={`${s.shade} ${v === shade ? s.shadeOn : ''}`}
                    onClick={() => setShade(v)}
                  >
                    <span className={s.swatch} style={{ background: `rgba(10,12,14,${(1 - v / 100).toFixed(2)})` }} />
                    {v}%
                    <span className={`${s.status} ${r?.state === 'error' ? s.statusErr : ''}`}>
                      {r?.state === 'done' ? 'ready' : r?.state === 'error' ? 'retry' : 'working'}
                    </span>
                  </button>
                )
              })}
            </div>
            <div className={s.row}>
              <p className={s.hint}>Drag the slider to compare. Tap a shade to switch.</p>
              <button type="button" className={s.secondary} onClick={reset}>Use a different photo</button>
            </div>

            <section className={s.card}>
              <h2 className={s.h2}>Like {shade}%? Get a price.</h2>
              <p className={s.hint}>{shop.name} will text or call you with a quote for {shade}% tint.</p>
              {sent ? (
                <p className={s.ok} style={{ marginTop: 14 }}>Got it. {shop.name} will reach out shortly.</p>
              ) : (
                <form className={s.form} onSubmit={sendQuote} noValidate>
                  <label className={s.label}>
                    Name
                    <input className={s.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" />
                  </label>
                  <label className={s.label}>
                    Phone
                    <input className={s.input} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" />
                  </label>
                  <label className={s.label}>
                    Year, make and model (optional)
                    <input className={s.input} value={form.vehicle} onChange={(e) => setForm({ ...form, vehicle: e.target.value })} placeholder="2022 Ford F-150" />
                  </label>
                  <input
                    className={s.hidden}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    value={form.website_url}
                    onChange={(e) => setForm({ ...form, website_url: e.target.value })}
                  />
                  <button type="submit" className={s.primary} disabled={sending}>
                    {sending ? 'Sending…' : `Get my ${shade}% price`}
                  </button>
                  {formError && <p className={s.error}>{formError}</p>}
                </form>
              )}
            </section>
          </>
        )}

        <p className={s.fine}>
          The preview is an illustration made by AI from your photo; real film looks can vary with light and glass.
          {' '}{shop.name} will confirm which shades are legal for your vehicle in Louisiana. Your photo is not saved.
        </p>
      </div>
    </div>
  )
}
