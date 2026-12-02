'use client';

/** Scripts we can translate from, with the language each one most likely is. */
const SCRIPTS: { re: RegExp; lang: string }[] = [
  { re: /[ঀ-৿]/, lang: 'Bengali' },
  { re: /[஀-௿]/, lang: 'Tamil' },
  { re: /[ఀ-౿]/, lang: 'Telugu' },
  { re: /[ಀ-೿]/, lang: 'Kannada' },
  { re: /[ഀ-ൿ]/, lang: 'Malayalam' },
  { re: /[઀-૿]/, lang: 'Gujarati' },
  { re: /[਀-੿]/, lang: 'Punjabi' },
  { re: /[ऀ-ॿ]/, lang: 'Hindi' },
];

const INDIC = /[ऀ-෿]/;

/**
 * Which Indian language a passage is written in, or null if it is not in an Indic script.
 * Devanagari is shared by Hindi, Marathi and Maithili, so the student's chosen language wins there.
 */
export function detectIndianLanguage(text: string, chosen?: string): string | null {
  const hit = SCRIPTS.find((s) => s.re.test(text));
  if (!hit) return null;
  if (hit.lang === 'Hindi' && (chosen === 'Marathi' || chosen === 'Maithili')) return chosen;
  return hit.lang;
}

const ISO: Record<string, string> = {
  Hindi: 'hi',
  Marathi: 'mr',
  Maithili: 'mai',
  Bengali: 'bn',
  Tamil: 'ta',
  Telugu: 'te',
  Kannada: 'kn',
  Malayalam: 'ml',
  Gujarati: 'gu',
  Punjabi: 'pa',
};

// Chrome's built-in Translator API (on-device). Not yet in TypeScript's DOM types.
interface BrowserTranslator {
  translate(text: string): Promise<string>;
  destroy?: () => void;
}
interface TranslatorFactory {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(o: { sourceLanguage: string; targetLanguage: string }): Promise<BrowserTranslator>;
}

/** Swap maths out for placeholders so translation can never mangle formulas. */
function protectMath(text: string) {
  const saved: string[] = [];
  const masked = text.replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, (m) => `⟦${saved.push(m) - 1}⟧`);
  return { masked, restore: (s: string) => s.replace(/⟦\s*(\d+)\s*⟧/g, (_, i) => saved[Number(i)] ?? '') };
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error('timeout')), ms)),
  ]);
}

async function translateOnDevice(text: string, iso: string): Promise<string | null> {
  const factory = (globalThis as unknown as { Translator?: TranslatorFactory }).Translator;
  if (!factory) return null;
  try {
    const pair = { sourceLanguage: iso, targetLanguage: 'en' };
    const availability = await withTimeout(factory.availability(pair), 3000);
    if (availability !== 'available') {
      // Language pack not installed yet: start the download for next time,
      // but do not make the student wait on it now.
      if (availability === 'downloadable') factory.create(pair).then((t) => t.destroy?.()).catch(() => {});
      return null;
    }
    const translator = await withTimeout(factory.create(pair), 5000);
    const { masked, restore } = protectMath(text);

    // Line by line keeps Markdown structure (headings, list markers, table rows) intact.
    const lines = masked.split('\n');
    const out: string[] = [];
    for (const line of lines) {
      if (!INDIC.test(line)) {
        out.push(line);
        continue;
      }
      const lead = line.match(/^\s*(#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s*)?/)?.[0] ?? '';
      if (line.trim().startsWith('|')) {
        const cells = line.split('|');
        const translated = await Promise.all(cells.map((c) => (INDIC.test(c) ? withTimeout(translator.translate(c.trim()), 15000) : c)));
        out.push(translated.map((c, i) => (INDIC.test(cells[i]) ? ` ${c} ` : c)).join('|'));
      } else {
        out.push(lead + (await withTimeout(translator.translate(line.slice(lead.length)), 15000)));
      }
    }
    translator.destroy?.();
    return restore(out.join('\n'));
  } catch {
    return null;
  }
}

async function translateWithVidya(text: string, language: string): Promise<string> {
  const res = await fetch('/api/translate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  const data = (await res.json().catch(() => null)) as { translation?: string; error?: string } | null;
  if (!res.ok || !data?.translation) throw new Error(data?.error || 'Translation is unavailable right now. Please try again.');
  return data.translation;
}

export interface TranslationResult {
  text: string;
  /** 'device' = the browser's on-device translator; 'vidya' = the Vidya model. */
  via: 'device' | 'vidya';
}

export async function translateToEnglish(text: string, language: string): Promise<TranslationResult> {
  const iso = ISO[language];
  if (iso) {
    const local = await translateOnDevice(text, iso);
    if (local) return { text: local, via: 'device' };
  }
  return { text: await translateWithVidya(text, language), via: 'vidya' };
}

