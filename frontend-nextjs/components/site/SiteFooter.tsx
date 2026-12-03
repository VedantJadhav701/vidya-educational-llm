import Link from 'next/link';
import { KolamMotif, Logo } from '@/components/brand/Brand';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Playground', href: '/playground' },
      { label: 'Focus Lab', href: '/focus' },
      { label: 'Model', href: '/#model' },
      { label: 'Languages', href: '/#languages' },
      { label: 'Benchmark', href: '/#benchmark' },
    ],
  },
  {
    title: 'Learn with Vidya',
    links: [
      { label: 'Maths', href: '/playground?subject=math' },
      { label: 'Physics', href: '/playground?subject=physics' },
      { label: 'Chemistry', href: '/playground?subject=chemistry' },
      { label: 'Biology', href: '/playground?subject=biology' },
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-line bg-bg-subtle">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 grid gap-12 md:grid-cols-[1.6fr_1fr_1fr]">
        <div className="flex flex-col gap-5 max-w-sm">
          <Logo />
          <p className="text-[15px] leading-relaxed text-muted">
            An AI tutor for Indian classrooms. Built in India, for every student who learns best in their own
            language.
          </p>
          <KolamMotif className="w-36 h-7" />
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-[13px] font-medium uppercase tracking-[0.12em] text-muted mb-4">{col.title}</h2>
            <ul className="flex flex-col gap-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[15px] text-ink-2 hover:text-ink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6 text-[14px] text-muted">
          <p>© {new Date().getFullYear()} Vidya · Made in India</p>
        </div>
      </div>
    </footer>
  );
}
