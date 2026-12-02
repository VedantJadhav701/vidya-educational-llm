import Link from 'next/link';

/** Diya mark: a saffron flame over a lamp bowl, on an ink tile. */
export function LogoMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" className="fill-btn" />
      <path d="M16 6.5c2.6 3.3 4.4 5.9 4.4 8.4a4.4 4.4 0 0 1-8.8 0c0-2.5 1.8-5.1 4.4-8.4Z" fill="#EE6A1F" />
      <path d="M16 11.5c1.1 1.5 1.8 2.6 1.8 3.6a1.8 1.8 0 0 1-3.6 0c0-1 .7-2.1 1.8-3.6Z" fill="#FFD9A8" />
      <path d="M8.5 20.5c2 3 4.6 4.4 7.5 4.4s5.5-1.4 7.5-4.4" fill="none" className="stroke-btn-ink" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = '/', className = '' }: { href?: string; className?: string }) {
  return (
    <Link href={href} className={`inline-flex items-center gap-2.5 group ${className}`} aria-label="Vidya home">
      <LogoMark className="w-8 h-8 transition-transform group-hover:-rotate-3" />
      <span className="font-display text-[26px] leading-none tracking-[-0.02em] text-ink">vidya</span>
    </Link>
  );
}

/**
 * Kolam ornament: a chain of loops woven around pulli dots,
 * drawn from the South Indian threshold-art tradition.
 */
export function KolamMotif({ className = 'w-40 h-8' }: { className?: string }) {
  const dots = [20, 40, 60, 80, 100, 120, 140];
  return (
    <svg viewBox="0 0 160 32" className={className} aria-hidden="true" fill="none">
      <path
        d="M6 16C6 6 18 6 20 16S34 26 40 16 54 6 60 16 74 26 80 16 94 6 100 16 114 26 120 16 134 6 140 16 154 26 154 16"
        className="stroke-saffron"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6 16C6 26 18 26 20 16S34 6 40 16 54 26 60 16 74 6 80 16 94 26 100 16 114 6 120 16 134 26 140 16 154 6 154 16"
        className="stroke-indigo"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.7"
      />
      {dots.map((x) => (
        <circle key={x} cx={x} cy={16} r={1.9} className="fill-ink" opacity="0.75" />
      ))}
    </svg>
  );
}
