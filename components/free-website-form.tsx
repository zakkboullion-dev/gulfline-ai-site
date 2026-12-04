'use client'

import React, { useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { trackLead } from '@/lib/track'

// The claim form on /free-website. Posts to the same /api/contact route as the contact
// page, with form: 'free-website' so the route applies the claim rules and the lead
// email's subject starts "Free website claim:".

const ONLINE_CHOICES = ['No website', 'Facebook page only', 'A website that needs work', 'Not sure'] as const

type Field = 'businessName' | 'name' | 'phone' | 'email' | 'onlineNow'
type Errors = Partial<Record<Field, string>>

// 16px text stops iPhones zooming into a field on focus; 48px keeps every target easy to tap.
const inputStyle: React.CSSProperties = { fontSize: '1rem', minHeight: 48 }
const errorStyle: React.CSSProperties = { marginTop: '0.4rem', fontSize: '0.85rem', color: '#FCA5A5' }

function validate(fd: FormData): Errors {
  const errors: Errors = {}
  const businessName = String(fd.get('businessName') || '').trim()
  const name = String(fd.get('name') || '').trim()
  const phone = String(fd.get('phone') || '').trim()
  const email = String(fd.get('email') || '').trim()
  if (businessName.length < 2) errors.businessName = 'Enter your business name.'
  if (name.length < 2) errors.name = 'Enter your name.'
  if (phone.replace(/\D/g, '').length < 10) errors.phone = 'Enter a phone number with area code.'
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Check this email address, or leave it blank.'
  if (!fd.get('onlineNow')) errors.onlineNow = 'Pick the one that fits best.'
  return errors
}

export function FreeWebsiteForm() {
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)
  const [failed, setFailed] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    setFailed(null)

    // Honeypot: bots fill the hidden field, people never see it.
    if (fd.get('website_url')) return

    const found = validate(fd)
    setErrors(found)
    const first = (Object.keys(found) as Field[])[0]
    if (first) {
      const el = form.querySelector<HTMLElement>(first === 'onlineNow' ? 'input[name="onlineNow"]' : `#fw-${first}`)
      el?.focus()
      return
    }

    const payload = {
      form: 'free-website',
      businessName: String(fd.get('businessName') || '').trim(),
      name: String(fd.get('name') || '').trim(),
      phone: String(fd.get('phone') || '').trim(),
      email: String(fd.get('email') || '').trim(),
      onlineNow: String(fd.get('onlineNow') || ''),
      service: 'Free Website Build + Hosting',
      message: String(fd.get('message') || '').trim(),
    }

    setSubmitting(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json().catch(() => ({ ok: false }))
      if (!data.ok) {
        // A 400 is a field problem worth showing as-is; anything else gets the plain fallback.
        setFailed(res.status === 400 && data.error ? `${data.error}.` : 'That did not go through.')
        return
      }
      trackLead('Free website claim')
      setSentTo(payload.phone)
      form.reset()
    } catch {
      setFailed('That did not go through.')
    } finally {
      setSubmitting(false)
    }
  }

  if (sentTo) {
    return (
      <div className="glass-card" role="status" style={{ padding: 'clamp(1.75rem, 5vw, 2.5rem)', textAlign: 'center' }}>
        <div
          style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'rgba(34,211,238,0.1)', border: '1px solid rgba(34,211,238,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem',
          }}
        >
          <CheckCircle2 size={30} color="var(--cyan)" />
        </div>
        <h2 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '1.75rem', color: 'var(--white)', marginBottom: '0.75rem' }}>
          Got it. Your free website is claimed.
        </h2>
        <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '28rem', margin: '0 auto' }}>
          We will call you at {sentTo} to get started. Questions before then? Email{' '}
          <a href="mailto:gulflineai@gmail.com" style={{ color: 'var(--cyan)' }}>gulflineai@gmail.com</a>.
        </p>
      </div>
    )
  }

  const fieldProps = (field: Field) => ({
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `fw-${field}-error` : undefined,
  })
  const clear = (field: Field) => () => { if (errors[field]) setErrors((p) => ({ ...p, [field]: undefined })) }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.4rem' }}>

      {/* Honeypot, same name the contact form and the API route use */}
      <input name="website_url" type="text" style={{ display: 'none' }} autoComplete="off" tabIndex={-1} aria-hidden="true" />

      {failed && (
        <div role="alert" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '1rem', fontSize: '0.95rem', color: '#FCA5A5', lineHeight: 1.6 }}>
          {failed} Please try again, or email us at{' '}
          <a href="mailto:gulflineai@gmail.com" style={{ color: 'var(--cyan)', textDecoration: 'underline' }}>gulflineai@gmail.com</a>{' '}
          with your business name and phone number and we will take it from there.
        </div>
      )}

      <div>
        <label className="label-dark" htmlFor="fw-businessName">Business name *</label>
        <input className="input-dark" style={inputStyle} id="fw-businessName" name="businessName" type="text" autoComplete="organization" required onChange={clear('businessName')} {...fieldProps('businessName')} />
        {errors.businessName && <p id="fw-businessName-error" style={errorStyle}>{errors.businessName}</p>}
      </div>

      <div>
        <label className="label-dark" htmlFor="fw-name">Your name *</label>
        <input className="input-dark" style={inputStyle} id="fw-name" name="name" type="text" autoComplete="name" required onChange={clear('name')} {...fieldProps('name')} />
        {errors.name && <p id="fw-name-error" style={errorStyle}>{errors.name}</p>}
      </div>

      <div>
        <label className="label-dark" htmlFor="fw-phone">Phone *</label>
        <input className="input-dark" style={inputStyle} id="fw-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="(337) 555-0123" onChange={clear('phone')} {...fieldProps('phone')} />
        {errors.phone && <p id="fw-phone-error" style={errorStyle}>{errors.phone}</p>}
      </div>

      <div>
        <label className="label-dark" htmlFor="fw-email">Email (optional)</label>
        <input className="input-dark" style={inputStyle} id="fw-email" name="email" type="email" inputMode="email" autoComplete="email" onChange={clear('email')} {...fieldProps('email')} />
        {errors.email && <p id="fw-email-error" style={errorStyle}>{errors.email}</p>}
      </div>

      <fieldset aria-describedby={errors.onlineNow ? 'fw-onlineNow-error' : undefined} style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend className="label-dark">What do you have online now? *</legend>
        <div style={{ display: 'grid', gap: '0.6rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 14rem), 1fr))' }}>
          {ONLINE_CHOICES.map((choice) => (
            <label
              key={choice}
              className="input-dark"
              style={{ ...inputStyle, display: 'flex', alignItems: 'center', gap: '0.7rem', cursor: 'pointer' }}
            >
              <input
                type="radio"
                name="onlineNow"
                value={choice}
                onChange={clear('onlineNow')}
                aria-invalid={errors.onlineNow ? true : undefined}
                style={{ width: '1.15rem', height: '1.15rem', accentColor: 'var(--cyan)', flexShrink: 0 }}
              />
              <span>{choice}</span>
            </label>
          ))}
        </div>
        {errors.onlineNow && <p id="fw-onlineNow-error" style={errorStyle}>{errors.onlineNow}</p>}
      </fieldset>

      <div>
        <label className="label-dark" htmlFor="fw-message">Anything we should know? (optional)</label>
        <textarea className="input-dark" style={{ fontSize: '1rem', resize: 'vertical' }} id="fw-message" name="message" rows={3} maxLength={2000} placeholder="Your Facebook page, your current site's address, best time to call" />
      </div>

      <button type="submit" className="btn-primary" disabled={submitting} style={{ minHeight: 52, fontSize: '1rem' }}>
        {submitting ? 'Sending...' : 'Claim My Free Website'}
      </button>

      <p style={{ textAlign: 'center', fontSize: '0.85rem', color: 'rgba(240,244,255,0.4)', lineHeight: 1.6 }}>
        Saying yes here gets you a call, not a bill. The build is free, and hosting starts once your site is live.
      </p>
    </form>
  )
}
