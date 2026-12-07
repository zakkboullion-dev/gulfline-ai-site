import type { CSSProperties } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { plans } from '@/lib/site'

// The two monthly plans after the free build: side by side on desktop, stacked on phones.
// Terms live in lib/site.ts (copied from company/offers.md in the hub; change them there first).
export function PlanCards({ style }: { style?: CSSProperties }) {
  return (
    <div
      className="stage-group"
      style={{
        display: 'grid', gap: '1.25rem', textAlign: 'left',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 18rem), 1fr))',
        maxWidth: '44rem',
        ...style,
      }}
    >
      {plans.map((plan) => (
        <div
          key={plan.name}
          className="glass-card"
          style={{
            padding: '1.75rem', display: 'flex', flexDirection: 'column',
            ...(plan.highlight ? { borderColor: 'rgba(34,211,238,0.4)' } : {}),
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <h3 style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 700, fontSize: '1.3rem', color: 'var(--white)' }}>
              {plan.name}
            </h3>
            <span className="badge-cyan" style={{ fontSize: '0.65rem' }}>{plan.tag}</span>
          </div>
          <p style={{ fontFamily: "var(--font-barlow), 'Barlow', sans-serif", fontWeight: 800, fontSize: '2.25rem', color: 'var(--cyan)', lineHeight: 1, marginBottom: '0.75rem' }}>
            {plan.price}<span style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--muted)' }}>/mo</span>
          </p>
          <p style={{ fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.65, marginBottom: '1.25rem' }}>
            {plan.summary}
          </p>
          <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {plan.points.map((pt) => (
              <li key={pt} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.6rem' }}>
                <CheckCircle2 size={15} color="var(--cyan)" style={{ marginTop: '3px', flexShrink: 0 }} />
                <span style={{ fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.55 }}>{pt}</span>
              </li>
            ))}
          </ul>
          {plan.note && (
            <p style={{ fontSize: '0.8rem', color: 'rgba(240,244,255,0.4)', lineHeight: 1.6, marginTop: '1.1rem' }}>
              {plan.note}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
