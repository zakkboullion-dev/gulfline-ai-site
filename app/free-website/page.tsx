import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { PlanCards } from '@/components/plan-cards'
import { FreeWebsiteForm } from '@/components/free-website-form'
import { pageMetadata } from '@/lib/site'

// The page JJ sends owners to after a call (and the QR code points at). One screen of
// plain terms, then the form. Every claim here is in company/offers.md in the hub or
// already elsewhere on the site; keep it that way.
export const metadata = pageMetadata({
  title: 'Claim Your Free Website | Gulfline AI, Lake Charles, LA',
  description: 'Lake Charles business owners: claim a free custom website. We design and build it at no charge, then hosting is $29.99/mo, or $79/mo with small edits handled for you.',
  path: '/free-website',
})

const steps = [
  'Fill out the form below. It takes about a minute.',
  'We call you and collect your logo, photos and the words you want on the site.',
  'We build it. You look it over before it goes live.',
  'Once it is live, you pay for hosting: $29.99 a month, or $79 a month for Care.',
]

const answers = [
  {
    q: 'What is the catch?',
    a: 'We own the design and code while you pay for hosting. Your logo, photos and words are always yours. That is how we can build it free.',
  },
  {
    q: 'What if I want to stop?',
    a: 'The hosting plan has no contract and you can cancel anytime. The site comes down at the end of your last paid month, or you can buy it outright if you want to keep it.',
  },
  {
    q: 'I already have a Facebook page.',
    a: 'Keep it. The website works alongside it, so someone who searches your name finds your hours, your address and a number they can tap to call.',
  },
  {
    q: 'What is not included?',
    a: 'Online stores, online ordering, booking systems and custom apps are quoted separately, before we start, so you see the number first.',
  },
]

const h2Style: React.CSSProperties = {
  fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
  fontWeight: 700,
  fontSize: 'clamp(1.5rem, 4vw, 2.1rem)',
  color: 'var(--white)',
  lineHeight: 1.15,
  marginBottom: '1.5rem',
}

export default function FreeWebsitePage() {
  return (
    <>
      <Header />
      <main style={{ background: 'var(--navy)' }}>

        {/* Hero */}
        <section className="hero-grid relative overflow-hidden" style={{ padding: 'clamp(3.5rem, 10vw, 6rem) 0 clamp(2.5rem, 6vw, 4rem)' }}>
          <div className="orb orb-blue" style={{ width: 420, height: 420, top: '-20%', left: '-10%' }} />
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32" style={{ background: 'linear-gradient(to bottom, transparent, var(--navy))' }} />
          <div className="container relative mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '40rem', margin: '0 auto' }}>
              <div className="badge-cyan mb-6">Lake Charles, Louisiana</div>
              <h1
                className="glow-text text-balance"
                style={{
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                  fontWeight: 800,
                  fontSize: 'clamp(2.4rem, 8vw, 4rem)',
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                  color: 'var(--white)',
                  marginBottom: '1.25rem',
                }}
              >
                Claim your<br />
                <span style={{ color: 'var(--cyan)', fontStyle: 'italic' }}>free website.</span>
              </h1>
              <p style={{ fontSize: 'clamp(1.05rem, 2.5vw, 1.2rem)', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.5rem' }}>
                We design and build your business a custom website at no charge. Then $29.99 a
                month keeps it online. Tell us who you are and we will call you to get started.
              </p>
              <a
                href="#claim"
                style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: 48,
                  background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)', color: '#fff',
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '1rem',
                  padding: '0.875rem 2rem', borderRadius: '10px', boxShadow: '0 0 30px rgba(27,79,216,0.45)',
                  textDecoration: 'none',
                }}
              >
                Claim It Now
              </a>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section style={{ padding: '2rem 0 3.5rem' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '40rem', margin: '0 auto' }}>
              <h2 style={h2Style}>How it works</h2>
              <ol style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                {steps.map((step, i) => (
                  <li key={step} style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                    <span
                      aria-hidden="true"
                      style={{
                        flexShrink: 0, width: 36, height: 36, borderRadius: '50%',
                        border: '1px solid rgba(34,211,238,0.35)', background: 'rgba(34,211,238,0.08)',
                        color: 'var(--cyan)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '0.95rem',
                      }}
                    >
                      {i + 1}
                    </span>
                    <p style={{ fontSize: '1rem', color: 'rgba(240,244,255,0.75)', lineHeight: 1.6, paddingTop: '0.4rem' }}>{step}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* Terms */}
        <section style={{ background: 'var(--navy-mid)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', padding: '3.5rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '44rem', margin: '0 auto' }}>
              <h2 style={h2Style}>The terms, in plain words</h2>
              <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.75rem' }}>
                The build is free. After launch you pick one of two monthly plans. Hosting is the
                standard one. Care is there if you would rather hand the small changes to us.
              </p>
              <PlanCards style={{ marginBottom: '2.5rem' }} />

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {answers.map((item, i) => (
                  <div
                    key={item.q}
                    style={{
                      borderTop: '1px solid var(--border)', padding: '1.25rem 0',
                      ...(i === answers.length - 1 ? { borderBottom: '1px solid var(--border)' } : {}),
                    }}
                  >
                    <h3 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '1.05rem', color: 'var(--white)', marginBottom: '0.5rem' }}>
                      {item.q}
                    </h3>
                    <p style={{ fontSize: '0.95rem', color: 'var(--muted)', lineHeight: 1.7 }}>{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Form */}
        <section id="claim" style={{ padding: '3.5rem 0 5rem', scrollMarginTop: '5rem' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '36rem', margin: '0 auto' }}>
              <h2 style={h2Style}>Claim your free website</h2>
              <FreeWebsiteForm />
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
