import type { Metadata, Viewport } from 'next';
import {
  Inter,
  Instrument_Serif,
  JetBrains_Mono,
  Noto_Sans_Devanagari,
  Noto_Sans_Bengali,
  Noto_Sans_Tamil,
  Noto_Sans_Telugu,
  Noto_Sans_Kannada,
  Noto_Sans_Malayalam,
  Noto_Sans_Gujarati,
  Noto_Sans_Gurmukhi,
} from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains', display: 'swap' });

// Indic faces: script subsets only, not preloaded. Each ships with a unicode-range,
// so a browser downloads a script's font only when that script appears on screen.
const deva = Noto_Sans_Devanagari({ subsets: ['devanagari'], variable: '--font-deva', display: 'swap', preload: false });
const beng = Noto_Sans_Bengali({ subsets: ['bengali'], variable: '--font-beng', display: 'swap', preload: false });
const taml = Noto_Sans_Tamil({ subsets: ['tamil'], variable: '--font-taml', display: 'swap', preload: false });
const telu = Noto_Sans_Telugu({ subsets: ['telugu'], variable: '--font-telu', display: 'swap', preload: false });
const knda = Noto_Sans_Kannada({ subsets: ['kannada'], variable: '--font-knda', display: 'swap', preload: false });
const mlym = Noto_Sans_Malayalam({ subsets: ['malayalam'], variable: '--font-mlym', display: 'swap', preload: false });
const gujr = Noto_Sans_Gujarati({ subsets: ['gujarati'], variable: '--font-gujr', display: 'swap', preload: false });
const guru = Noto_Sans_Gurmukhi({ subsets: ['gurmukhi'], variable: '--font-guru', display: 'swap', preload: false });

const fontVars = [inter, serif, mono, deva, beng, taml, telu, knda, mlym, gujr, guru]
  .map((f) => f.variable)
  .join(' ');

const SITE_URL = 'https://vidya.dpulsai.com';
const DESCRIPTION =
  'Vidya is an AI tutor for Indian students. Ask NCERT Maths and Science questions in 11 Indian languages and get clear, step-by-step answers with formulas, graphs and diagrams.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Vidya — AI tutor for India, in your language',
    template: '%s · Vidya',
  },
  description: DESCRIPTION,
  applicationName: 'Vidya',
  authors: [{ name: 'DPULSE AI', url: 'https://dpulsai.com' }],
  creator: 'DPULSE AI',
  publisher: 'DPULSE AI Private Limited',
  keywords: [
    'NCERT',
    'AI tutor',
    'Indian languages',
    'Hindi',
    'Tamil',
    'Marathi',
    'Bengali',
    'JEE',
    'NEET',
    'CBSE',
  ],
  openGraph: {
    title: 'Vidya — AI tutor for India, in your language',
    description: DESCRIPTION,
    url: SITE_URL,
    siteName: 'Vidya by DPULSE AI',
    locale: 'en_IN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Vidya — AI tutor for India, in your language',
    description: DESCRIPTION,
  },
};

export const viewport: Viewport = {
  themeColor: '#fbfaf7',
};

// Runs before paint so a saved theme applies without a flash. Light is the default; dark only
// when the visitor has chosen it with the theme toggle.
const themeScript = `(function(){try{if(localStorage.getItem('vidya-theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
