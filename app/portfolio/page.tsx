import Link from 'next/link'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { pageMetadata } from '@/lib/site'
import { ExternalLink, ArrowRight, Lock, Hammer } from 'lucide-react'
import { SitePreview } from '@/components/site-preview'

export const metadata = pageMetadata({
  title: 'Website Portfolio: Lake Charles Businesses & Churches | Gulfline AI',
  description: 'Web projects built by Gulfline AI in Lake Charles, Louisiana: local business sites, client portals, web apps, church websites, and more. Real work for real clients.',
  path: '/portfolio',
})

type Project = {
  name: string
  url: string | null
  category: string
  location: string
  tags: string[]
  description: string
  built: string[]
  partner: string | null
  // Saved screenshot in /public/images/portfolio (made with gulfline-videos/social/siteshots.mjs).
  image?: string
  // For entries with no public link: 'private' is a login-only product, 'building' is work in progress.
  state?: 'private' | 'building'
}

const projects: Project[] = [
  {
    name: 'Blaze Tint',
    url: 'https://blazetint.com',
    image: '/images/portfolio/blaze-tint.jpg',
    category: 'Window Tint Shop Website',
    location: 'Sulphur, Louisiana',
    tags: ['Website', 'Quote Tool', 'Local Business'],
    description:
      'A Sulphur window tint shop needed a site that answers the first question every caller asks: how much for my car? We built a fast site with a quote tool, so customers pick their vehicle and tint and see a price before they ever pick up the phone.',
    built: [
      'Custom website design built from scratch',
      'Quote tool: pick a vehicle and tint, see a price',
      'Services, tint shades, and gallery pages',
      'Domain moved over and launched on blazetint.com',
      'Mobile-first and fast-loading',
    ],
    partner: null,
  },
  {
    name: 'Expert Business & Tax Advisors',
    url: 'https://expertadvisorsla.com',
    image: '/images/portfolio/expert-advisors.jpg',
    category: 'Bookkeeping & Tax Firm Website',
    location: 'Kinder, Louisiana',
    tags: ['Website', 'Booking', 'Web App'],
    description:
      'Jacob LaCour’s bookkeeping, payroll, and tax firm was rebranding and needed a new site to match. We rebuilt it under the new name with online booking, then added a time clock his business clients use to track their employees’ hours.',
    built: [
      'Full rebuild and launch under the new brand',
      'Online booking pages for consultations',
      'Service pages for bookkeeping, payroll, tax, and CFO work',
      'Employee time clock with office, employer, and employee logins',
      'Mobile-first and fast-loading',
    ],
    partner: null,
  },
  {
    name: 'DHDO Client Portal & CRM',
    url: null,
    state: 'private',
    category: 'Client Portal / CRM / Web App',
    location: 'Lake Charles, Louisiana',
    tags: ['Client Portal', 'CRM', 'Web App'],
    description:
      'DHDO sells property documentation, and that documentation needs somewhere to live. A 3D scan is worth nothing if the homeowner can’t find it two years later, mid-claim, on a phone. We built the platform their service runs on: each property’s 3D model, floor plans, photos, and tagged inventory behind a private client login, plus the staff side where the team manages clients, scans, and requests.',
    built: [
      'Secure per-client login and access control',
      'Hosted 3D model and floor-plan viewer',
      'Home inventory tagged with make, model, serial, and replacement value',
      'One-click shareable property links, homeowner to adjuster',
      'Staff CRM: clients, scans, referrals, and notifications',
      'Works on phone, tablet, and desktop',
    ],
    partner: null,
  },
  {
    name: 'DHDO Scan',
    url: 'https://dhdoscan.com',
    image: '/images/portfolio/dhdo-scan.jpg',
    category: 'Business Website',
    location: 'Lake Charles, Louisiana',
    tags: ['Website', 'Lead Capture'],
    description:
      'The front door for a Lake Charles company selling something most people have never bought before: 3D property scanning and home inventory, done before a storm, so you are not arguing with an insurer from memory afterwards. The site had to explain the idea, earn trust fast, and turn that into a booked scan.',
    built: [
      'Custom design built from scratch',
      'Explains an unfamiliar service in plain terms',
      'Book-a-scan and lead capture',
      'Service and pricing pages',
      'Mobile-optimized',
    ],
    partner: null,
  },
  {
    name: 'DHDO Mobile App',
    url: null,
    state: 'building',
    category: 'App Development',
    location: 'Lake Charles, Louisiana',
    tags: ['Mobile App', 'In Progress'],
    description:
      'The next step for DHDO: the client portal as an app. Homeowners will be able to sign up, open their property record, and keep their home inventory up to date from their phone. This one is in active development.',
    built: [
      'App version of the client portal',
      'Sign-up and plans inside the app',
      'Home inventory from your phone',
      'In development now',
    ],
    partner: null,
  },
  {
    name: 'Precision Auto Shine',
    url: 'https://precision-demo-a.vercel.app',
    image: '/images/portfolio/precision-auto-shine.jpg',
    category: 'Mobile Detailing Website',
    location: 'Sulphur, Louisiana',
    tags: ['Website', 'Local Business'],
    description:
      'A mobile detailer who runs his whole business from his phone needed a site that looks as sharp as his work. We designed a dark showroom-style site around his logo, with his services and a simple way to request a detail.',
    built: [
      'Custom dark design built around the logo',
      'Service and package pages',
      'Request-a-detail form',
      'Mobile-first and fast-loading',
    ],
    partner: null,
  },
  {
    name: "Mazen's",
    url: 'https://mazens.com',
    image: '/images/portfolio/mazens.jpg',
    category: 'Restaurant Website',
    location: 'Lake Charles, Louisiana',
    tags: ['Website', 'Restaurant'],
    description:
      'A beloved Lake Charles restaurant needed a website as inviting as their food. We built a warm, appetizing site that showcases the menu and atmosphere and makes it effortless for locals and visitors to find them, check the menu, and come hungry.',
    built: [
      'Custom restaurant website design',
      'Menu and offerings front and center',
      'Location, hours, and contact info',
      'Mobile-first and fast-loading',
      'Built to drive local foot traffic',
    ],
    partner: null,
  },
  {
    name: 'Zion Travelers Baptist Church',
    url: 'https://zion-travelers-website.vercel.app/',
    image: '/images/portfolio/zion-travelers.jpg',
    category: 'Nonprofit / Church Website',
    location: 'Iowa, Louisiana',
    tags: ['Nonprofit', 'Website', 'Pro Bono'],
    description:
      'A historic Calcasieu Parish congregation needed a real home online. We designed and built a clean single-page site — worship times, the pastor’s welcome, community outreach, and a photo story of the church — with our design and build donated in full, as part of our commitment to giving back to the local community.',
    built: [
      'Custom single-page design built from scratch',
      'Worship schedule, pastor’s welcome, and outreach sections',
      'Photo gallery showcasing the congregation and events',
      'Address, map, and Facebook links wired up',
      'Mobile-first and fast-loading',
      'Design and build donated in full',
    ],
    partner: null,
  },
  {
    name: 'First Christian Church (Disciples of Christ)',
    url: 'https://first-christian-sulphur-website.vercel.app/',
    image: '/images/portfolio/first-christian.jpg',
    category: 'Nonprofit / Church Website',
    location: 'Sulphur, Louisiana',
    tags: ['Nonprofit', 'Website', 'Pro Bono'],
    description:
      'A Disciples of Christ congregation serving Sulphur since 1919 needed a modern home online. We designed and built a warm red-and-white single-page site — worship times, their heritage and faith, ministries, community life, and a photo gallery — built around the denomination’s chalice symbol and their open-table welcome, with our design and build donated in full.',
    built: [
      'Custom single-page design built from scratch',
      'Disciples of Christ chalice emblem and branding',
      'Worship times, story/heritage, and ministries sections',
      'Photo gallery with lightbox',
      'Address, map, phone, email, and Facebook wired up',
      'Mobile-first and fast-loading; design and build donated in full',
    ],
    partner: null,
  },
  {
    name: "Jab's Seafood",
    url: 'https://jabsseafood.com',
    image: '/images/portfolio/jabs-seafood.jpg',
    category: 'Local Business Website',
    location: 'Hackberry, Louisiana',
    tags: ['Website', 'Local Business'],
    description: "Jab's Seafood is a Louisiana seafood business serving the local community. We built their online presence to showcase their offerings and make it easy for customers to find and contact them.",
    built: ['Business website with branding', 'Product and service showcase', 'Contact and location info', 'Mobile-first design', 'Optimized for local SEO'],
    partner: 'Bryant Marketing Services, LLC',
  },
  {
    name: 'Joey for Judge',
    url: 'https://joeyforjudge.com',
    image: '/images/portfolio/joey-for-judge.jpg',
    category: 'Political Campaign Website',
    location: 'Louisiana',
    tags: ['Campaign Site', 'Fast Turnaround'],
    description: 'A Louisiana judicial candidate needed a campaign website fast. We delivered a clean, professional site built to drive name recognition, communicate the platform, and reach voters.',
    built: ['Campaign site with clear messaging', 'Candidate bio and platform pages', 'Mobile-first design', 'Fast turnaround delivery', 'Social sharing optimized'],
    partner: 'Bryant Marketing Services, LLC',
  },
]

export default function PortfolioPage() {
  return (
    <>
      <Header />
      <main style={{ background: 'var(--navy)' }}>

        {/* Hero */}
        <section className="hero-grid relative overflow-hidden" style={{ padding: '7rem 0 5rem' }}>
          <div className="orb orb-blue" style={{ width: 450, height: 450, top: '-15%', right: '5%' }} />
          <div
            className="pointer-events-none absolute"
            style={{ left: '-4%', top: '50%', transform: 'translateY(-50%)', width: 'clamp(260px, 35vw, 480px)', opacity: 0.04, filter: 'blur(1px)' }}
          >
            <img src="/images/logo-watermark.webp" alt="" width={700} height={467} loading="lazy" decoding="async" style={{ width: '100%', height: 'auto' }} />
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 h-32" style={{ background: 'linear-gradient(to bottom, transparent, var(--navy))' }} />

          <div className="container relative mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '48rem' }}>
              <div className="badge-cyan mb-6">Our Work</div>
              <h1
                className="glow-text"
                style={{
                  fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 800,
                  fontSize: 'clamp(2.5rem, 6vw, 4.5rem)',
                  lineHeight: 1.05, letterSpacing: '-0.03em',
                  color: 'var(--white)', marginBottom: '1.5rem',
                }}
              >
                Built by<br />
                <span style={{ color: 'var(--cyan)', fontStyle: 'italic' }}>Gulfline AI.</span>
              </h1>
              <p style={{ fontSize: 'clamp(1rem, 2vw, 1.2rem)', color: 'var(--muted)', lineHeight: 1.75, maxWidth: '34rem' }}>
                Real projects for real businesses. Every client gets our full attention — we are early and growing, and we intend to keep it that way.
              </p>
            </div>
          </div>
        </section>

        {/* Projects */}
        <section style={{ padding: '5rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '60rem', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {projects.map((project) => (
                <div
                  key={project.name}
                  className="glass-card"
                  style={{ overflow: 'hidden', transition: 'border-color 0.3s' }}
                >
                  {/* Live site preview, or a private-portal placeholder when there's no public URL */}
                  {project.url ? (
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ display: 'block', overflow: 'hidden', borderBottom: '1px solid var(--border)' }}
                    >
                      <SitePreview url={project.url} name={project.name} image={project.image} />
                    </a>
                  ) : (
                    <div
                      style={{
                        borderBottom: '1px solid var(--border)',
                        padding: '3.5rem 2rem',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.85rem',
                        textAlign: 'center',
                        background: 'linear-gradient(135deg, var(--navy-mid) 0%, rgba(27,79,216,0.18) 100%)',
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 52,
                          height: 52,
                          borderRadius: '14px',
                          border: '1px solid var(--border-mid)',
                          background: 'rgba(34,211,238,0.1)',
                          color: 'var(--cyan)',
                        }}
                      >
                        {project.state === 'building' ? <Hammer size={22} /> : <Lock size={22} />}
                      </span>
                      <span style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '1.15rem', color: 'var(--white)' }}>
                        {project.name}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>
                        {project.state === 'building' ? 'In development' : 'Secure client portal, private by design'}
                      </span>
                    </div>
                  )}
                  {/* Card header */}
                  <div style={{ padding: '1.75rem 2rem', borderBottom: '1px solid var(--border)', display: 'flex', flexWrap: 'wrap', gap: '1.25rem', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.75rem' }}>
                        {project.tags.map((t) => (
                          <span key={t} className="badge-cyan" style={{ fontSize: '0.65rem' }}>{t}</span>
                        ))}
                      </div>
                      <h2 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '1.5rem', color: 'var(--white)', marginBottom: '0.25rem' }}>{project.name}</h2>
                      <p style={{ fontSize: '0.8rem', color: 'rgba(240,244,255,0.35)' }}>{project.category} · {project.location}</p>
                    </div>
                    {project.url ? (
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border-mid)', borderRadius: '8px', padding: '0.6rem 1.1rem', fontSize: '0.85rem', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, color: 'var(--muted)', textDecoration: 'none', transition: 'border-color 0.2s, color 0.2s', flexShrink: 0 }}
                      >
                        Visit Site <ExternalLink size={13} />
                      </a>
                    ) : (
                      <span
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', border: '1px solid var(--border-mid)', borderRadius: '8px', padding: '0.6rem 1.1rem', fontSize: '0.85rem', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, color: 'rgba(240,244,255,0.4)', flexShrink: 0 }}
                      >
                        {project.state === 'building' ? <><Hammer size={13} /> In Progress</> : <><Lock size={13} /> Private Portal</>}
                      </span>
                    )}
                  </div>

                  {/* Card body */}
                  <div style={{ padding: '2rem', display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
                    <div>
                      <p style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(240,244,255,0.3)', marginBottom: '0.75rem' }}>About the Project</p>
                      <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.75 }}>{project.description}</p>
                      {project.partner && (
                        <p style={{ marginTop: '1rem', fontSize: '0.78rem', color: 'rgba(240,244,255,0.25)' }}>
                          In partnership with <span style={{ color: 'rgba(240,244,255,0.4)' }}>{project.partner}</span>
                        </p>
                      )}
                    </div>
                    <div>
                      <p style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(240,244,255,0.3)', marginBottom: '0.75rem' }}>What We Built</p>
                      <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        {project.built.map((b) => (
                          <li key={b} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.65rem', fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                            <span style={{ marginTop: '0.45rem', width: 6, height: 6, borderRadius: '50%', background: 'var(--cyan)', flexShrink: 0, display: 'block' }} />
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* More coming */}
        <section style={{ background: 'var(--navy-mid)', borderTop: '1px solid var(--border)', padding: '4rem 0', textAlign: 'center' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <p style={{ fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'rgba(240,244,255,0.3)', marginBottom: '0.75rem' }}>More Coming Soon</p>
            <h2 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: 'clamp(1.4rem, 3vw, 2rem)', color: 'var(--white)', marginBottom: '0.75rem' }}>We add new work as projects launch.</h2>
            <p style={{ fontSize: '0.95rem', color: 'var(--muted)', maxWidth: '30rem', margin: '0 auto' }}>
              Client portals and web apps are in active development. Check back — or reach out and your project could be next.
            </p>
          </div>
        </section>

        {/* CTA */}
        <section style={{ padding: '6rem 0' }}>
          <div className="container mx-auto px-4 lg:px-8">
            <div style={{ maxWidth: '52rem', margin: '0 auto', textAlign: 'center', border: '1px solid rgba(27,79,216,0.35)', borderRadius: '24px', padding: 'clamp(2.5rem, 6vw, 4.5rem) clamp(1.5rem, 5vw, 4rem)', background: 'linear-gradient(135deg, rgba(27,79,216,0.1) 0%, rgba(34,211,238,0.05) 100%)', position: 'relative', overflow: 'hidden' }}>
              <div className="orb orb-cyan" style={{ width: 250, height: 250, bottom: '-40%', right: '-5%', opacity: 0.4 }} />
              <div style={{ position: 'relative', zIndex: 1 }}>
                <h2 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 800, fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', color: 'var(--white)', marginBottom: '1rem', lineHeight: 1.1 }}>Want your project here?</h2>
                <p style={{ fontSize: '1rem', color: 'var(--muted)', lineHeight: 1.7, maxWidth: '26rem', margin: '0 auto 2rem' }}>
                  We build fast, clean, and right. Get in touch and tell us what you need.
                </p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                  <Link href="/contact" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'linear-gradient(135deg, #1B4FD8 0%, #2563EB 100%)', color: '#fff', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 600, fontSize: '0.95rem', padding: '0.875rem 2rem', borderRadius: '10px', textDecoration: 'none', boxShadow: '0 0 25px rgba(27,79,216,0.4)' }}>
                    Start a Project <ArrowRight size={16} />
                  </Link>
                  <Link href="/services" style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid rgba(240,244,255,0.15)', color: 'rgba(240,244,255,0.7)', fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 500, fontSize: '0.95rem', padding: '0.875rem 2rem', borderRadius: '10px', background: 'rgba(255,255,255,0.04)', textDecoration: 'none' }}>
                    View Services
                  </Link>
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
