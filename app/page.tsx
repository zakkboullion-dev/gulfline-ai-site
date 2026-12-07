import Link from 'next/link'
import { pageMetadata } from '@/lib/site'
import { PlanCards } from '@/components/plan-cards'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import {
  Globe, ShoppingBag, Bot, Workflow,
  Database, Mail, LayoutDashboard, Users,
  ArrowRight, ExternalLink, PhoneCall, BarChart3, Cable, CheckCircle2,
} from 'lucide-react'

export const metadata = pageMetadata({
  title: 'Free Website Design & Hosting in Lake Charles, LA | Gulfline AI',
  description: 'We design and build your business website free, then host it for $29.99/mo. Lake Charles team for websites, CRM integration, analytics and AI tools.',
  path: '/',
})

const pillars = [
  {
    icon: Globe, anchor: 'websites', title: 'Website Design & Hosting',
    desc: 'A custom site for your business, built free. Then $29.99/mo keeps it online with hosting and SSL. Changes after launch are quoted before we touch anything.',
    points: ['Designed for your business, not a template', 'Built for phones first and fast to load', 'Hosting and SSL handled for you'],
  },
  {
    icon: Database, anchor: 'crm', title: 'CRM Integration',
    desc: 'Every form, call, and lead lands in the CRM you already use, so nothing sits in one person’s inbox.',
    points: ['HubSpot, Salesforce, GoHighLevel', 'Website forms wired straight in', 'Instant alerts to your team'],
  },
  {
    icon: BarChart3, anchor: 'analytics', title: 'Data Analytics',
    desc: 'See where your leads and sales come from on one screen instead of five separate logins.',
    points: ['Website and lead tracking set up correctly', 'One dashboard across your tools', 'Reports written in plain English'],
  },
  {
    icon: Cable, anchor: 'integrations', title: 'Custom Integrations',
    desc: 'If two of your programs should talk to each other and don’t, we build the connection.',
    points: ['Scheduling, invoicing, CRM, and email tools connected', 'Custom API work for software without a plug-in', 'Copy-and-paste steps taken off your staff'],
  },
]

const baseServices = [
  { icon: ShoppingBag,    title: 'Shopify & E-Commerce',        desc: 'Full store builds — design, products, payments, launch-ready.' },
  { icon: LayoutDashboard,title: 'Web Apps & Client Portals',   desc: 'Dashboards, portals, databases, auth — built to your workflow.' },
  { icon: Bot,            title: 'AI Chatbots',                 desc: '24/7 chatbots trained on your business, embedded on your site.' },
  { icon: PhoneCall,      title: 'AI Voice Agents',             desc: 'A voice agent that answers your phone, books jobs, and captures leads 24/7.' },
  { icon: Workflow,       title: 'Lead Intake & Automation',    desc: 'Capture, qualify, and route leads automatically — zero manual work.' },
  { icon: Mail,           title: 'SMS & Email Pipelines',       desc: 'Automated follow-ups triggered by real customer behavior.' },
  { icon: Users,          title: 'Agency Partnerships',         desc: 'You handle the strategy. We handle the build. White-label friendly.' },
]
// Doubled so the horizontal scroll loops without a visible seam.
const services = [...baseServices, ...baseServices]

const steps = [
  { num: '01', title: 'Discovery Call',   body: 'We learn about your business, goals, and pain points. Free, no pitch, just a real conversation.' },
  { num: '02', title: 'Scope & Quote',    body: 'You get a clear plan — what we build, the timeline, the price. You approve before we start anything.' },
  { num: '03', title: 'Build & Review',   body: 'We build, you review. Regular updates, your feedback shapes the final product.' },
  { num: '04', title: 'Launch & Support', body: 'We go live and stay available. Updates, fixes, and new features as you grow.' },
]

const portfolio: { name: string; url: string; tags: string[]; desc: string; partner: string | null }[] = [
  { name: "Mazen's", url: 'https://mazens.com', tags: ['Website', 'Restaurant'], desc: 'A Lake Charles restaurant site that puts the menu, hours, and location up front.', partner: null },
  { name: 'First Christian Church', url: 'https://first-christian-sulphur-website.vercel.app/', tags: ['Website', 'Nonprofit'], desc: 'A Sulphur congregation serving since 1919, now with a modern home online. Design and build donated.', partner: null },
  { name: "Jab's Seafood", url: 'https://jabsseafood.com', tags: ['Website', 'Local Business'], desc: 'Louisiana seafood business site built to drive local engagement.', partner: 'Bryant Marketing' },
]

const faqs = [
  { q: 'What does Gulfline AI build?',             a: 'Websites and hosting, CRM integrations, analytics dashboards, and custom connections between the programs you already use. We also build Shopify stores, web apps, AI chatbots, and AI voice agents.' },
  { q: 'What does it cost?',                        a: 'A standard business website is built free, then $29.99/mo for hosting, or $79/mo for the Care plan, which adds up to 30 minutes of edits a month. Other edits and everything else (stores, apps, CRM, analytics, integrations) are quoted before we start, so you see the number first.' },
  { q: 'What happens if I cancel hosting?',         a: 'You can cancel anytime. The site comes down at the end of your last paid month. Your logo, photos, and text are always yours, and you can buy the site outright if you want to keep it.' },
  { q: 'Can you connect my existing tools?',        a: 'Yes. HubSpot, Salesforce, GoHighLevel, Google Workspace, Zapier, Make, and custom APIs. If a program has an API or an export, we can usually connect it.' },
  { q: 'How long does a project take?',             a: 'Landing pages in 2–5 days. Full sites and web apps typically 2–4 weeks depending on scope.' },
  { q: 'Do you work with marketing agencies?',      a: 'Yes. We partner as the technical build team — white-label or collaborative, your call.' },
  { q: 'Where are you based?',                      a: 'Lake Charles, Louisiana. We build websites for businesses in Lake Charles and across Southwest Louisiana, and work remotely with clients anywhere.' },
  { q: 'What if I already have a site?',            a: 'Send us the link. We do redesigns and rebuilds too.' },
]

export default function HomePage() {
  return (
    <>
      <Header />
      <main style={{ background: 'var(--navy)' }}>

        {/* ── HERO ── */}
        <section
          className="hero-grid relative overflow-hidden"
          style={{ minHeight: '92vh', display: 'flex', alignItems: 'center' }}
        >
          {/* Orbs */}
          <div className="orb orb-blue" style={{ width: 600, height: 600, top: '-10%', left: '-5%' }} />
          <div className="orb orb-cyan" style={{ width: 400, height: 400, bottom: '5%', right: '10%' }} />
          <div className="scan-line" />

          {/* G watermark */}
          <div
            className="pointer-events-none absolute"
            style={{
              right: '-4%',
              top: '50%',
              transform: 'translateY(-50%)',
              width: 'clamp(320px, 45vw, 620px)',
              opacity: 0.055,
              userSelect: 'none',
              filter: 'blur(1px)',
            }}
          >
            <img src="/images/logo-watermark.webp" alt="" width={700} height={467} loading="lazy" decoding="async" style={{ width: '100%', height: 'auto' }} />
          </div>

          {/* Fade out bottom */}
          <div
            className="pointer-events-none absolute bottom-0 left-0 right-0 h-40"
            style={{ background: 'linear-gradient(to bottom, transparent, var(--navy))' }}
          />

          <div className="container relative mx-auto px-4 lg:px-8" style={{ paddingTop: "clamp(4rem, 12vw, 7rem)", paddingBottom: "clamp(4rem, 12vw, 7rem)" }}>
            <div className="mx-auto max-w-5xl text-center">

              <div className="badge-cyan mb-8">Lake Charles, Louisiana</div>

              <h1
                className="glow-text text-balance mask-reveal"
                style={{
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                  fontWeight: 800,
                  fontSize: 'clamp(2.8rem, 7vw, 5.5rem)',
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                  color: 'var(--white)',
                  marginBottom: '1.5rem',
                }}
              >
                Your Website, Built Free.<br />
                <span style={{ color: 'var(--cyan)', fontStyle: 'italic' }}>$29.99/mo Keeps It Online.</span>
              </h1>

              <p
                style={{
                  fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                  color: 'var(--muted)',
                  lineHeight: 1.7,
                  maxWidth: '42rem',
                  margin: '0 auto 2.5rem',
                }}
              >
                Website design and hosting for businesses in Lake Charles and Southwest Louisiana.
                We build your custom website at no charge, then host it for $29.99 a month. When you want more, we connect it to your CRM, put your
                numbers on one dashboard, and get your programs talking to each other.
              </p>

              <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                <Link
                  href="/free-website"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)',
                    color: '#fff',
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    padding: '0.875rem 2rem',
                    borderRadius: '10px',
                    boxShadow: '0 0 30px rgba(27,79,216,0.45)',
                    transition: 'opacity 0.2s, transform 0.2s',
                    textDecoration: 'none',
                  }}
                >
                  Claim a Free Build <ArrowRight size={16} />
                </Link>
                <Link
                  href="/portfolio"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    border: '1px solid rgba(240,244,255,0.15)',
                    color: 'rgba(240,244,255,0.7)',
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 500,
                    fontSize: '0.95rem',
                    padding: '0.875rem 2rem',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.04)',
                    transition: 'border-color 0.2s, color 0.2s',
                    textDecoration: 'none',
                  }}
                >
                  See Our Work
                </Link>
              </div>
              <p style={{ marginTop: '1.25rem', fontSize: '0.8rem', color: 'rgba(240,244,255,0.4)', letterSpacing: '0.02em' }}>
                Cancel anytime · Edits quoted separately · First call is free
              </p>

            </div>
          </div>
        </section>

        {/* ── TRUST BAR ── */}
        <div className="section-line" />
        <section style={{ background: 'var(--navy-mid)', padding: '1.25rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem 1.5rem',
                fontSize: '0.75rem',
                fontWeight: 500,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'rgba(240,244,255,0.35)',
                fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
              }}
            >
              {['Websites & Hosting', 'CRM Integration', 'Data Analytics', 'Custom Integrations', 'AI Voice Agents', 'Shopify Stores'].map((t, i) => (
                <span key={t} style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
                  {i > 0 && <span style={{ color: 'rgba(34,211,238,0.3)' }}>·</span>}
                  {t}
                </span>
              ))}
            </div>
          </div>
        </section>
        <div className="section-line" />

        {/* ── FOUR PILLARS ── */}
        <section style={{ background: 'var(--navy)', padding: '6rem 0 1rem' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '68rem', margin: '0 auto' }}>
              <div className="badge-cyan mb-4">What We Do Best</div>
              <h2
                style={{
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                  fontWeight: 700,
                  fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                  color: 'var(--white)',
                  lineHeight: 1.15,
                  marginBottom: '1rem',
                }}
              >
                Start with a website.<br />Grow into a connected business.
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '40rem', marginBottom: '3rem' }}>
                Most of our clients start with the free website. The other three are what we add
                once it&apos;s live and you can see what the business needs next.
              </p>
              {/* 24rem minimum keeps this a 2x2 grid on desktop, never a 3+1 orphan */}
              <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 24rem), 1fr))' }}>
                {pillars.map((p) => {
                  const Icon = p.icon
                  return (
                    <Link
                      key={p.anchor}
                      href={`/services#${p.anchor}`}
                      className="glass-card"
                      style={{ padding: '2rem', textDecoration: 'none', display: 'flex', flexDirection: 'column', transition: 'border-color 0.3s' }}
                    >
                      <div
                        style={{
                          width: 48, height: 48, borderRadius: 12,
                          background: 'rgba(27,79,216,0.2)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          marginBottom: '1.25rem',
                        }}
                      >
                        <Icon size={22} color="var(--cyan)" />
                      </div>
                      <h3 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '1.3rem', color: 'var(--white)', marginBottom: '0.6rem' }}>
                        {p.title}
                      </h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.25rem' }}>
                        {p.desc}
                      </p>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginBottom: '1.5rem' }}>
                        {p.points.map((pt) => (
                          <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                            <CheckCircle2 size={15} color="var(--cyan)" style={{ marginTop: '3px', flexShrink: 0 }} />
                            <span style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.55 }}>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <span
                        className="animated-link"
                        style={{ marginTop: 'auto', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, fontSize: '0.875rem' }}
                      >
                        How it works <ArrowRight size={14} />
                      </span>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── PROMO BANNER ── */}
        <section style={{ background: 'var(--navy)', padding: '5rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div
              style={{
                maxWidth: '60rem', margin: '0 auto', position: 'relative', overflow: 'hidden',
                border: '1px solid rgba(34,211,238,0.4)', borderRadius: '24px',
                padding: 'clamp(2.5rem, 6vw, 4rem) clamp(1.5rem, 5vw, 3.5rem)',
                background: 'linear-gradient(135deg, rgba(27,79,216,0.18) 0%, rgba(34,211,238,0.07) 100%)',
                textAlign: 'center',
              }}
            >
              <div className="orb orb-cyan" style={{ width: 300, height: 300, top: '-45%', right: '-8%', opacity: 0.5 }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div
                  className="badge-cyan mb-6"
                  style={{ background: 'rgba(34,211,238,0.16)', color: 'var(--cyan)', fontWeight: 700 }}
                >
                  ★ How the Pricing Works
                </div>
                <h2
                  style={{
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 800,
                    fontSize: 'clamp(1.9rem, 5vw, 3rem)',
                    color: 'var(--white)',
                    lineHeight: 1.1,
                    marginBottom: '0.85rem',
                  }}
                >
                  Why the Build Is Free.
                </h2>
                <p style={{ fontSize: 'clamp(1rem, 2vw, 1.15rem)', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '36rem', margin: '0 auto 2rem' }}>
                  Most agencies charge $1,500–$3,000 just to build. We build yours for free.
                  Then you pick a monthly plan: hosting only, or Care if you would rather hand
                  the small changes to us too.
                </p>

                {/* Price — free build (was $1,500+), then hosting only. Edits are billed separately. */}
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '1.1rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
                  <span
                    style={{
                      textDecoration: 'line-through',
                      textDecorationColor: 'rgba(240,90,100,0.85)',
                      textDecorationThickness: '2px',
                      color: 'rgba(240,244,255,0.45)',
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                      fontWeight: 600,
                      fontSize: 'clamp(1.5rem, 4vw, 2.25rem)',
                    }}
                  >
                    $1,500+ build
                  </span>
                  <span
                    style={{
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                      fontWeight: 800,
                      color: 'var(--cyan)',
                      fontSize: 'clamp(3rem, 9vw, 5rem)',
                      lineHeight: 1,
                      letterSpacing: '-0.01em',
                    }}
                  >
                    FREE
                  </span>
                </div>
                <p style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)', color: 'var(--white)', marginBottom: '1.75rem' }}>
                  then pick your monthly plan
                </p>

                <PlanCards style={{ margin: '0 auto 2rem' }} />

                <Link
                  href="/free-website"
                  style={{
                    display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                    background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)',
                    color: '#fff',
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '0.95rem',
                    padding: '0.875rem 2.25rem', borderRadius: '10px',
                    boxShadow: '0 0 30px rgba(27,79,216,0.45)',
                    textDecoration: 'none',
                  }}
                >
                  Claim a Free Build <ArrowRight size={16} />
                </Link>
                <p style={{ marginTop: '1.1rem', fontSize: '0.8rem', color: 'rgba(240,244,255,0.4)', letterSpacing: '0.02em' }}>
                  Free build · $29.99/mo hosting or $79/mo Care · First call is free
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ── WHAT WE BUILD — Horizontal Scroll ── */}
        <section style={{ background: 'var(--navy)', padding: '6rem 0', overflow: 'hidden' }}>
          <div className="container mx-auto px-4 lg:px-8 mb-10">
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div className="badge-cyan mb-4">Also In Our Shop</div>
                <h2
                  style={{
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 700,
                    fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                    color: 'var(--white)',
                    lineHeight: 1.15,
                  }}
                >
                  One team.<br />Everything else your business needs online.
                </h2>
              </div>
              <Link
                href="/services"
                className="animated-link"
                style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, fontSize: '0.9rem', whiteSpace: 'nowrap' }}
              >
                View All Services →
              </Link>
            </div>
          </div>

          {/* Scroll mask + track */}
          <div style={{ position: 'relative' }}>
            <div
              style={{
                position: 'absolute', top: 0, left: 0, width: 120, height: '100%', zIndex: 2,
                background: 'linear-gradient(to right, var(--navy), transparent)',
                pointerEvents: 'none',
              }}
            />
            <div
              style={{
                position: 'absolute', top: 0, right: 0, width: 120, height: '100%', zIndex: 2,
                background: 'linear-gradient(to left, var(--navy), transparent)',
                pointerEvents: 'none',
              }}
            />
            <div style={{ overflow: 'hidden', padding: '1rem 0' }}>
              <div className="scroll-track">
                {services.map((s, i) => {
                  const Icon = s.icon
                  // The second half is a visual copy for the seamless loop: hidden from
                  // screen readers and search, and not a heading, so the list reads once.
                  const isLoopCopy = i >= baseServices.length
                  const Title = isLoopCopy ? 'span' : 'h3'
                  return (
                    <Link
                      href="/services"
                      key={i}
                      className="service-card"
                      style={{ textDecoration: 'none' }}
                      aria-hidden={isLoopCopy || undefined}
                      tabIndex={isLoopCopy ? -1 : undefined}
                    >
                      <div
                        style={{
                          width: 40, height: 40, borderRadius: 10,
                          background: 'rgba(27,79,216,0.2)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          marginBottom: '1.25rem',
                        }}
                      >
                        <Icon size={20} color="var(--cyan)" />
                      </div>
                      <Title
                        style={{
                          display: 'block',
                          fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                          fontWeight: 600,
                          fontSize: '1rem',
                          color: 'var(--white)',
                          marginBottom: '0.6rem',
                        }}
                      >
                        {s.title}
                      </Title>
                      <p style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                        {s.desc}
                      </p>
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ── HOW WE WORK — Vertical Timeline ── */}
        <section style={{ background: 'var(--navy-mid)', padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ display: 'grid', gap: '3rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', alignItems: 'start' }}>

              {/* Left — sticky heading */}
              <div style={{ position: 'relative' }}>
                <div className="badge-cyan mb-4">How We Work</div>
                <h2
                  style={{
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 700,
                    fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                    color: 'var(--white)',
                    lineHeight: 1.15,
                    marginBottom: '1.5rem',
                  }}
                >
                  Simple process.<br />No surprises.
                </h2>
                <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '28rem' }}>
                  From first call to launch day, you always know exactly where things stand and what comes next.
                </p>
                <Link
                  href="/contact"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    marginTop: '2rem',
                    background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)',
                    color: '#fff',
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 600,
                    fontSize: '0.875rem',
                    padding: '0.75rem 1.5rem',
                    borderRadius: '8px',
                    textDecoration: 'none',
                  }}
                >
                  Start Now <ArrowRight size={15} />
                </Link>
              </div>

              {/* Right — timeline */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                {steps.map((step, i) => (
                  <div key={step.num} className="timeline-item">
                    <div className="timeline-num">{step.num}</div>
                    <div style={{ paddingTop: '0.75rem' }}>
                      <h3
                        style={{
                          fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                          fontWeight: 600,
                          fontSize: '1.15rem',
                          color: 'var(--white)',
                          marginBottom: '0.6rem',
                        }}
                      >
                        {step.title}
                      </h3>
                      <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                        {step.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>

        {/* ── PORTFOLIO PREVIEW ── */}
        <section style={{ background: 'var(--navy)', padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div className="mb-12">
              <div className="badge-cyan mb-4">Our Work</div>
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <h2
                  style={{
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 700,
                    fontSize: 'clamp(1.75rem, 4vw, 2.75rem)',
                    color: 'var(--white)',
                    lineHeight: 1.15,
                  }}
                >
                  Real projects.<br />Real businesses.
                </h2>
                <Link
                  href="/portfolio"
                  className="animated-link"
                  style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, fontSize: '0.9rem' }}
                >
                  Full Portfolio →
                </Link>
              </div>
            </div>
            <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
              {portfolio.map((p) => (
                <div key={p.name} className="glass-card" style={{ padding: '1.75rem', transition: 'border-color 0.3s' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    {p.tags.map((t) => (
                      <span key={t} className="badge-cyan" style={{ fontSize: '0.65rem' }}>{t}</span>
                    ))}
                  </div>
                  <h3
                    style={{
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                      fontWeight: 600,
                      fontSize: '1.2rem',
                      color: 'var(--white)',
                      marginBottom: '0.6rem',
                    }}
                  >
                    {p.name}
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
                    {p.desc}
                  </p>
                  {p.partner && (
                    <p style={{ fontSize: '0.75rem', color: 'rgba(240,244,255,0.25)', marginBottom: '1rem' }}>
                      In partnership with {p.partner}
                    </p>
                  )}
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animated-link"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.875rem', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500 }}
                  >
                    Visit Site <ExternalLink size={13} />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── COMPANY QUOTE ── */}
        <section style={{ background: 'var(--navy-mid)', padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '52rem', margin: '0 auto' }}>
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start' }}>
                <div className="quote-bar" style={{ minHeight: '8rem' }} />
                <div>
                  <p
                    style={{
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                      fontWeight: 600,
                      fontSize: 'clamp(1.2rem, 3vw, 1.65rem)',
                      color: 'var(--white)',
                      lineHeight: 1.55,
                      marginBottom: '2rem',
                      fontStyle: 'italic',
                    }}
                  >
                    "We started Gulfline AI because we kept seeing the same problem — businesses that needed real digital work getting handed templates, bloated agencies, and vendors who disappeared after launch. We build custom because generic doesn&apos;t work. Every client gets our full attention, a clear plan, and something that actually ships."
                  </p>
                  <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap' }}>
                    <div>
                      <p style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '0.9rem', color: 'var(--white)' }}>Zakk Boullion</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--cyan)', marginTop: '2px' }}>CTO, Gulfline AI</p>
                    </div>
                    <div>
                      <p style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '0.9rem', color: 'var(--white)' }}>Jay Joseph</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--cyan)', marginTop: '2px' }}>CFO, Gulfline AI</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── FAQ ── */}
        <section style={{ background: 'var(--navy)', padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '56rem', margin: '0 auto' }}>
              <div className="badge-cyan mb-4">FAQ</div>
              <h2
                style={{
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                  fontWeight: 700,
                  fontSize: 'clamp(1.75rem, 4vw, 2.5rem)',
                  color: 'var(--white)',
                  marginBottom: '3rem',
                  lineHeight: 1.15,
                }}
              >
                Answers to the questions<br />we get most.
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                {faqs.map((faq, i) => (
                  <div
                    key={faq.q}
                    style={{
                      borderTop: '1px solid var(--border)',
                      padding: '1.5rem 0',
                      ...(i === faqs.length - 1 ? { borderBottom: '1px solid var(--border)' } : {}),
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                        fontWeight: 600,
                        fontSize: '1rem',
                        color: 'var(--white)',
                        marginBottom: '0.6rem',
                      }}
                    >
                      {faq.q}
                    </h3>
                    <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.7 }}>{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── CTA ── */}
        <section style={{ background: 'var(--navy-mid)', padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div
              style={{
                maxWidth: '52rem',
                margin: '0 auto',
                textAlign: 'center',
                border: '1px solid rgba(27,79,216,0.35)',
                borderRadius: '24px',
                padding: 'clamp(2.5rem, 6vw, 5rem) clamp(1.5rem, 5vw, 4rem)',
                background: 'linear-gradient(135deg, rgba(27,79,216,0.1) 0%, rgba(34,211,238,0.05) 100%)',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div className="orb orb-blue" style={{ width: 300, height: 300, top: '-50%', left: '-10%', opacity: 0.5 }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h2
                  style={{
                    fontFamily: "var(--font-barlow), 'Barlow', sans-serif",
                    fontWeight: 800,
                    fontSize: 'clamp(1.75rem, 5vw, 3rem)',
                    color: 'var(--white)',
                    lineHeight: 1.1,
                    marginBottom: '1.25rem',
                  }}
                >
                  Ready to build<br />
                  <span style={{ color: 'var(--cyan)' }}>something real?</span>
                </h2>
                <p style={{ fontSize: '1.05rem', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '30rem', margin: '0 auto 2.5rem' }}>
                  First call is always free. Tell us what you need and we will put together a plan — no jargon, no pressure.
                </p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <Link
                    href="/contact"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                      background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)',
                      color: '#fff',
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '0.95rem',
                      padding: '0.875rem 2rem', borderRadius: '10px',
                      boxShadow: '0 0 30px rgba(27,79,216,0.45)',
                      textDecoration: 'none',
                    }}
                  >
                    Get a Free Quote <ArrowRight size={16} />
                  </Link>
                  <a
                    href="mailto:gulflineai@gmail.com"
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                      border: '1px solid rgba(240,244,255,0.15)',
                      color: 'rgba(240,244,255,0.7)',
                      fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, fontSize: '0.95rem',
                      padding: '0.875rem 2rem', borderRadius: '10px',
                      background: 'rgba(255,255,255,0.04)',
                      textDecoration: 'none',
                    }}
                  >
                    Email Us Directly
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </>
  )
}
