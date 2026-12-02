'use client';

import { useEffect, useState } from 'react';
import { ExternalLink, Maximize2, X } from 'lucide-react';

interface ImageCardProps {
  url: string;
  title: string;
}

/** Reference image from Wikipedia, with an accessible full-size viewer. */
export default function ImageCard({ url, title }: ImageCardProps) {
  const [hasError, setHasError] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (hasError) return null;

  return (
    <>
      <figure className="w-full max-w-[320px] rounded-2xl border border-line bg-surface overflow-hidden shadow-card">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`View ${title} full size`}
          className="group relative block w-full bg-white"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={title}
            loading="lazy"
            onError={() => setHasError(true)}
            className="w-full h-[180px] object-contain p-3"
          />
          <span className="absolute top-2 right-2 inline-flex items-center justify-center w-8 h-8 rounded-full bg-surface/90 border border-line text-ink-2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
            <Maximize2 className="w-3.5 h-3.5" />
          </span>
        </button>
        <figcaption className="flex items-center justify-between gap-2 px-4 py-2.5 border-t border-line text-[13px]">
          <span className="truncate text-ink">{title}</span>
          <span className="shrink-0 text-[12px] text-muted">Wikipedia</span>
        </figcaption>
      </figure>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={title}>
          <button type="button" aria-label="Close image" className="absolute inset-0 bg-ink/70 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-4xl rounded-3xl border border-line bg-surface p-4 sm:p-6 shadow-float">
            <div className="flex items-center justify-between gap-4 mb-4">
              <h2 className="text-[16px] font-medium truncate">{title}</h2>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full border border-line text-[14px] hover:border-line-strong"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Open original
                </a>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setOpen(false)}
                  aria-label="Close"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-btn text-btn-ink"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={title} className="mx-auto max-h-[70vh] w-auto object-contain rounded-xl bg-white p-2" />
          </div>
        </div>
      )}
    </>
  );
}
