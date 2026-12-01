/**
 * Abstract artwork used when a mix or series has no cover yet.
 * Rings = Deep Frequency, waves = Afro Journey, geometry = Turkish Reimagined.
 */
export function Artwork({ variant, label, className = '' }: { variant?: string | null; label?: string; className?: string }) {
  const kind = variant?.includes('afro') ? 'waves' : variant?.includes('turk') ? 'geo' : 'rings';
  return (
    <div className={`absolute inset-0 bg-ink ${className}`} aria-hidden="true">
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        {kind === 'rings' && (
          <g fill="none">
            {[180, 140, 100].map((r) => <circle key={r} cx="200" cy="200" r={r} stroke="rgb(var(--c-graphite))" />)}
            <circle cx="200" cy="200" r="60" stroke="rgb(var(--c-accent))" />
            <circle cx="200" cy="200" r="3" fill="rgb(var(--c-silver))" />
          </g>
        )}
        {kind === 'waves' && (
          <g fill="none">
            {[150, 180, 210, 240, 270].map((y, i) => (
              <path key={y} d={`M0 ${y} Q100 ${y - 80} 200 ${y} T400 ${y}`} stroke={i === 2 ? 'rgb(var(--c-accent))' : 'rgb(var(--c-graphite))'} />
            ))}
          </g>
        )}
        {kind === 'geo' && (
          <g transform="translate(200 200)" fill="none">
            <rect x="-110" y="-110" width="220" height="220" stroke="rgb(var(--c-graphite))" />
            <rect x="-110" y="-110" width="220" height="220" stroke="rgb(var(--c-accent))" transform="rotate(45)" />
            <rect x="-66" y="-66" width="132" height="132" stroke="rgb(var(--c-graphite))" />
            <rect x="-66" y="-66" width="132" height="132" stroke="rgb(var(--c-graphite))" transform="rotate(45)" />
            <circle r="26" stroke="rgb(var(--c-graphite))" />
          </g>
        )}
      </svg>
      {label && <span className="label absolute bottom-5 left-5 text-bone/80">{label}</span>}
    </div>
  );
}
