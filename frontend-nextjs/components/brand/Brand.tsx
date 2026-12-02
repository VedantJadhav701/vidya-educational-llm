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

export function GitHubIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

export function LinkedInIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

export function HuggingFaceIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" fill="#FFD21E" />
      <circle cx="8.8" cy="10" r="1.3" fill="#14152B" />
      <circle cx="15.2" cy="10" r="1.3" fill="#14152B" />
      <path d="M8 14c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4" stroke="#14152B" strokeWidth="1.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}
