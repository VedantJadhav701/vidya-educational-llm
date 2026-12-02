import Link from 'next/link';
import { GitHubIcon, HuggingFaceIcon, KolamMotif, LinkedInIcon, Logo } from '@/components/brand/Brand';

export const LINKS = {
  github: 'https://github.com/VedantJadhav701/vidya-educational-llm',
  model: 'https://huggingface.co/vedantjadhav701/edu-qwen-1.7b-merged',
  space: 'https://huggingface.co/spaces/vedantjadhav701/vidya-1.7b',
  linkedin: 'https://in.linkedin.com/in/vedantjadhav-ai',
  benchmark: 'https://github.com/VedantJadhav701/vidya-educational-llm/blob/main/local/benchmarks/VIDYA_BENCHMARK.md',
};

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Playground', href: '/playground' },
      { label: 'Focus Lab', href: '/focus' },
      { label: 'Languages', href: '/#languages' },
    ],
  },
  {
    title: 'Open source',
    links: [
      { label: 'Model weights', href: LINKS.model, external: true },
      { label: 'Source code', href: LINKS.github, external: true },
      { label: 'Benchmark report', href: LINKS.benchmark, external: true },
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
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="flex flex-col gap-5 max-w-sm">
          <Logo />
          <p className="text-[15px] leading-relaxed text-muted">
            An open-source AI tutor for Indian classrooms. Built in India, for every student who learns best in
            their own language.
          </p>
          <KolamMotif className="w-36 h-7" />
        </div>

        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h2 className="text-[13px] font-medium uppercase tracking-[0.12em] text-muted mb-4">{col.title}</h2>
            <ul className="flex flex-col gap-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  {'external' in l && l.external ? (
                    <a href={l.href} target="_blank" rel="noopener noreferrer" className="text-[15px] text-ink-2 hover:text-ink">
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="text-[15px] text-ink-2 hover:text-ink">
                      {l.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-line">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-6 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between text-[14px] text-muted">
          <p>© {new Date().getFullYear()} Vidya · MIT licensed · Made in India by Vedant Jadhav</p>
          <div className="flex items-center gap-2">
            {[
              { href: LINKS.github, label: 'GitHub', icon: <GitHubIcon /> },
              { href: LINKS.model, label: 'Hugging Face', icon: <HuggingFaceIcon /> },
              { href: LINKS.linkedin, label: 'LinkedIn', icon: <LinkedInIcon /> },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={s.label}
                className="w-9 h-9 inline-flex items-center justify-center rounded-full border border-line bg-surface text-ink-2 hover:text-ink"
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
