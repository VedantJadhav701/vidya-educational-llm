'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, X } from 'lucide-react';
import { Logo } from '@/components/brand/Brand';
import ThemeToggle from './ThemeToggle';

const NAV = [
  { href: '/playground', label: 'Playground' },
  { href: '/focus', label: 'Focus Lab' },
  { href: '/#languages', label: 'Languages' },
  { href: '/#benchmark', label: 'Benchmark' },
  { href: '/#open-source', label: 'Open source' },
];

export default function SiteHeader({ transparent = false }: { transparent?: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const solid = !transparent || scrolled || open;

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-[background-color,border-color,backdrop-filter] duration-300 border-b ${
        solid ? 'bg-bg/80 backdrop-blur-xl border-line' : 'bg-transparent border-transparent'
      }`}
    >
      <div className="mx-auto max-w-[1200px] h-16 px-4 sm:px-6 flex items-center justify-between gap-4">
        <Logo />

        <nav aria-label="Main" className="hidden md:flex items-center gap-1">
          {NAV.map((item) => {
            const active = item.href === pathname;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`px-3.5 py-2 rounded-full text-[15px] transition-colors ${
                  active ? 'text-ink bg-surface border border-line' : 'text-ink-2 hover:text-ink'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link
            href="/playground"
            className="hidden sm:inline-flex items-center gap-1.5 h-10 px-5 rounded-full bg-btn text-btn-ink text-[15px] font-medium hover:bg-btn-hover transition-colors"
          >
            Start learning
            <ArrowRight className="w-4 h-4" />
          </Link>
          <button
            type="button"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-line bg-surface text-ink"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? 'Close menu' : 'Open menu'}
          >
            {open ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" aria-label="Mobile" className="md:hidden border-t border-line bg-bg px-4 pb-6 pt-2">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between py-3.5 border-b border-line text-[17px] text-ink"
            >
              {item.label}
              <ArrowRight className="w-4 h-4 text-muted" />
            </Link>
          ))}
          <Link
            href="/playground"
            className="mt-5 flex items-center justify-center gap-2 h-12 rounded-full bg-btn text-btn-ink font-medium"
          >
            Start learning free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </nav>
      )}
    </header>
  );
}
