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

/** Progress messages shown to the student while translating. */
export type TranslateStatus = (message: string) => void;

interface CreateOptions {
  sourceLanguage: string;
  targetLanguage: string;
  monitor?: (m: EventTarget) => void;
}

/**
 * True when a passage is really English: at least 70% of its letters are Latin,
 * ignoring formulas. Guards against a "translation" that came back in the original script.
 */
export function isEnglish(text: string): boolean {
  const plain = text
    .replace(/\$\$[\s\S]*?\$\$|\$[^$\n]*\$/g, ' ')
    .replace(/<think>[\s\S]*?<\/think>/g, ' ');
  let latin = 0;
  let letters = 0;
  for (const ch of plain) {
    if (!/\p{L}/u.test(ch)) continue;
    letters += 1;
    if (/[A-Za-z]/.test(ch)) latin += 1;
  }
  return letters === 0 || latin / letters >= 0.7;
}

async function translateOnDevice(text: string, iso: string, onStatus?: TranslateStatus): Promise<string | null> {
  const factory = (globalThis as unknown as { Translator?: TranslatorFactory }).Translator;
  if (!factory) return null;
  const pair = { sourceLanguage: iso, targetLanguage: 'en' };
  let availability: string;
  try {
    availability = await withTimeout(factory.availability(pair), 3000);
  } catch {
    return null;
  }
  if (availability === 'unavailable') return null;

  try {
    // First use downloads the language pack once (Chrome/Edge). The click that started
    // this counts as the user gesture the browser requires for the download.
    if (availability !== 'available') onStatus?.('Downloading language pack (one time)…');
    const options: CreateOptions = {
      ...pair,
      monitor(m) {
        m.addEventListener('downloadprogress', (e) => {
          const loaded = (e as unknown as { loaded?: number }).loaded ?? 0;
          onStatus?.(`Downloading language pack… ${Math.round(loaded * 100)}%`);
        });
      },
    };
    const translator = await withTimeout(
      (factory.create as (o: CreateOptions) => Promise<BrowserTranslator>)(options),
      availability === 'available' ? 5000 : 60000
    );
    onStatus?.('Translating…');
    const { masked, restore } = protectMath(text);

    // Line by line keeps Markdown structure (headings, list markers, table rows) intact.
    const out: string[] = [];
    for (const line of masked.split('\n')) {
      if (!INDIC.test(line)) {
        out.push(line);
        continue;
      }
      const lead = line.match(/^\s*(#{1,6}\s+|[-*+]\s+|\d+[.)]\s+|>\s*)?/)?.[0] ?? '';
      if (line.trim().startsWith('|')) {
        const cells = line.split('|');
        const translated = await Promise.all(
          cells.map((c) => (INDIC.test(c) ? withTimeout(translator.translate(c.trim()), 15000) : c))
        );
        out.push(translated.map((c, i) => (INDIC.test(cells[i]) ? ` ${c} ` : c)).join('|'));
      } else {
        out.push(lead + (await withTimeout(translator.translate(line.slice(lead.length)), 15000)));
      }
    }
    translator.destroy?.();
    const result = restore(out.join('\n'));
    return isEnglish(result) ? result : null;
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
  if (!res.ok || !data?.translation) throw new Error(data?.error || UNAVAILABLE);
  if (!isEnglish(data.translation)) throw new Error(UNAVAILABLE);
  return data.translation;
}

const UNAVAILABLE =
  'English translation is not available in this browser right now. Open Vidya in Chrome or Edge to translate answers on your device.';

export interface TranslationResult {
  text: string;
  /** 'device' = the browser's on-device translator; 'vidya' = the Vidya model. */
  via: 'device' | 'vidya';
}

export async function translateToEnglish(
  text: string,
  language: string,
  onStatus?: TranslateStatus
): Promise<TranslationResult> {
  const iso = ISO[language];
  if (iso) {
    const local = await translateOnDevice(text, iso, onStatus);
    if (local) return { text: local, via: 'device' };
  }
  onStatus?.('Translating…');
  return { text: await translateWithVidya(text, language), via: 'vidya' };
}
