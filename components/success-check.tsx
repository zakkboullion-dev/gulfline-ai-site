// The confirmation mark shown after a form goes through: the ring and tick draw
// themselves, then one pulse radiates out (styles in globals.css, .success-check).
export function SuccessCheck({ size = 64 }: { size?: number }) {
  const icon = Math.round(size * 0.47)
  return (
    <span className="success-check" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={icon} height={icon} viewBox="0 0 28 28" fill="none" stroke="var(--cyan)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="14" cy="14" r="12" />
        <path d="M8.5 14.5l3.8 3.8 7.2-8" />
      </svg>
    </span>
  )
}
