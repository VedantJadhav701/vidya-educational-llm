import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  Brain,
  Cpu,
  Languages as LanguagesIcon,
  LineChart,
  Lock,
  Sigma,
  Timer,
} from 'lucide-react';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter, { LINKS } from '@/components/site/SiteFooter';
import { GitHubIcon, HuggingFaceIcon, KolamMotif, LinkedInIcon, LogoMark } from '@/components/brand/Brand';
import { LANGUAGES, SCRIPT_COUNT } from '@/lib/languages';

const SUBJECT_SCORES = [
  { label: 'Chemistry', value: 99.4 },
  { label: 'Physics', value: 95.6 },
  { label: 'Biology', value: 95.6 },
  { label: 'Mathematics', value: 82.5 },
];

const LANGUAGE_SCORES = [
  { label: 'English', value: 97.5 },
  { label: 'Marathi', value: 95.0 },
  { label: 'Hindi, Maithili, Tamil, Urdu', value: 92.5 },
  { label: 'Telugu, Bengali', value: 91.9 },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-3 text-[13px] font-medium uppercase tracking-[0.16em] text-saffron-ink">
      <span className="h-px w-6 bg-saffron" aria-hidden="true" />
      {children}
    </p>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-2">
        <span className="text-[15px] text-ink-2">{label}</span>
        <span className="font-mono text-[14px] text-ink tabular-nums">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2 rounded-full bg-bg-subtle overflow-hidden" role="presentation">
        <div
          className="h-full rounded-full bg-gradient-to-r from-saffron to-[#f5a35c]"
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

export default function Home() {
  const marquee = LANGUAGES.filter((l) => l.name !== 'English');

  return (
    <div className="relative bg-bg text-ink">
      {/* Dawn glow behind header + hero */}
      <div className="absolute inset-x-0 top-0 h-[760px] hero-glow pointer-events-none" aria-hidden="true" />
      <div
        className="absolute inset-x-0 top-0 h-[760px] dot-grid opacity-40 pointer-events-none [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        aria-hidden="true"
      />

      <SiteHeader transparent />

      <main>
        {/* ───────────── Hero ───────────── */}
        <section className="relative px-4 sm:px-6 pt-14 sm:pt-20 pb-16 text-center">
          <div className="mx-auto max-w-[920px] flex flex-col items-center">
            <a
              href={LINKS.model}
              target="_blank"
              rel="noopener noreferrer"
              className="animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 backdrop-blur pl-1.5 pr-3.5 py-1.5 text-[14px] text-ink-2 hover:text-ink shadow-card"
            >
              <span className="rounded-full bg-saffron-soft text-saffron-ink px-2.5 py-0.5 text-[12px] font-medium">Open source</span>
              Vidya 1.7B weights are on Hugging Face
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>

            <KolamMotif className="mt-10 w-44 h-9 animate-rise [animation-delay:80ms]" />

            <h1 className="mt-6 font-display text-[46px] leading-[1.02] sm:text-[68px] lg:text-[84px] tracking-[-0.025em] text-balance animate-rise [animation-delay:140ms]">
              Learning that speaks <em className="italic text-saffron-ink">your language</em>
            </h1>

            <p className="mt-6 max-w-[640px] text-[17px] sm:text-[19px] leading-relaxed text-ink-2 text-balance animate-rise [animation-delay:200ms]">
              Ask any NCERT Maths or Science question in Hindi, Tamil, Bengali or eight more Indian languages. Vidya
              explains it step by step, in your own script, with formulas, graphs and diagrams.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-center gap-3 animate-rise [animation-delay:260ms]">
              <Link
                href="/playground"
                className="inline-flex items-center gap-2 h-12 px-7 rounded-full bg-btn text-btn-ink text-[16px] font-medium hover:bg-btn-hover transition-colors shadow-float"
              >
                Start learning free
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-line-strong bg-surface text-ink text-[16px] hover:border-ink-2 transition-colors"
              >
                <GitHubIcon />
                View source
              </a>
            </div>

            <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[14px] text-muted animate-rise [animation-delay:320ms]">
              <li>Classes 6–12 · NCERT</li>
              <li>JEE &amp; NEET foundations</li>
              <li>No sign-up needed</li>
            </ul>
          </div>
        </section>

        {/* ───────────── Ask in your language marquee ───────────── */}
        <section aria-labelledby="ask-heading" className="relative pb-20">
          <h2 id="ask-heading" className="text-center text-[13px] font-medium uppercase tracking-[0.16em] text-muted mb-6">
            Ask the way you think
          </h2>
          <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="flex w-max gap-3 animate-marquee hover:[animation-play-state:paused]">
              {[...marquee, ...marquee].map((l, i) => (
                <Link
                  key={`${l.name}-${i}`}
                  href={`/playground?q=${encodeURIComponent(l.sample)}&lang=${l.name}`}
                  aria-hidden={i >= marquee.length ? true : undefined}
                  tabIndex={i >= marquee.length ? -1 : undefined}
                  className="flex items-center gap-3 rounded-full border border-line bg-surface pl-2 pr-5 py-2 shadow-card hover:border-line-strong transition-colors"
                >
                  <span className="rounded-full bg-bg-subtle px-2.5 py-1 text-[13px] text-muted">{l.native}</span>
                  <span className="text-[16px] text-ink whitespace-nowrap">{l.sample}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Product preview ───────────── */}
        <section className="px-4 sm:px-6 pb-24">
          <div className="mx-auto max-w-[1100px] rounded-[28px] border border-line bg-surface shadow-float overflow-hidden">
            <div className="flex items-center gap-2 px-5 h-12 border-b border-line bg-surface-2">
              <span className="w-3 h-3 rounded-full bg-line-strong" />
              <span className="w-3 h-3 rounded-full bg-line-strong" />
              <span className="w-3 h-3 rounded-full bg-line-strong" />
              <span className="ml-4 text-[13px] text-muted font-mono">vidya-edu.vercel.app/playground</span>
            </div>
            <div className="grid md:grid-cols-[230px_1fr]">
              <aside className="hidden md:flex flex-col gap-5 border-r border-line p-5 bg-bg/40 text-[14px]">
                <div>
                  <p className="text-[12px] uppercase tracking-[0.12em] text-muted mb-2">Language</p>
                  <p className="rounded-xl border border-line bg-surface px-3 py-2">हिन्दी · Hindi</p>
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.12em] text-muted mb-2">Subject</p>
                  {['Mathematics', 'Physics', 'Chemistry', 'Biology'].map((s) => (
                    <p
                      key={s}
                      className={`rounded-xl px-3 py-2 ${s === 'Physics' ? 'bg-saffron-soft text-saffron-ink font-medium' : 'text-ink-2'}`}
                    >
                      {s}
                    </p>
                  ))}
                </div>
                <div>
                  <p className="text-[12px] uppercase tracking-[0.12em] text-muted mb-2">Level</p>
                  <p className="text-ink-2 px-3">Class 9 · School</p>
                </div>
              </aside>
              <div className="p-5 sm:p-8 flex flex-col gap-6">
                <div className="self-end max-w-[85%] rounded-2xl rounded-br-md bg-indigo-soft px-4 py-3 text-[16px]">
                  न्यूटन का गति का दूसरा नियम उदाहरण के साथ समझाइए।
                </div>
                <div className="flex gap-3">
                  <LogoMark className="w-8 h-8 shrink-0" />
                  <div className="text-[15px] leading-relaxed text-ink-2 space-y-3">
                    <p className="font-semibold text-ink">न्यूटन का दूसरा नियम</p>
                    <p>किसी वस्तु पर लगने वाला बल उसके द्रव्यमान और त्वरण के गुणनफल के बराबर होता है।</p>
                    <p className="font-display text-[26px] text-ink text-center py-2">
                      <em>F</em> = <em>m</em> × <em>a</em>
                    </p>
                    <ol className="list-decimal pl-5 space-y-1 marker:text-saffron">
                      <li>2 kg की गेंद को 3 m/s² त्वरण देना है।</li>
                      <li>
                        बल = 2 × 3 = <strong className="text-ink">6 N</strong>
                      </li>
                    </ol>
                  </div>
                </div>
                <div className="mt-2 rounded-2xl border border-line bg-surface-2 px-4 py-3 flex items-center justify-between text-[15px] text-muted">
                  <span>Ask a follow-up in any language…</span>
                  <span className="w-9 h-9 rounded-full bg-saffron inline-flex items-center justify-center text-white">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── What Vidya does ───────────── */}
        <section className="px-4 sm:px-6 py-24 border-t border-line bg-bg-subtle">
          <div className="mx-auto max-w-[1200px]">
            <div className="max-w-[680px]">
              <Eyebrow>What Vidya does</Eyebrow>
              <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                A patient tutor for every classroom in India
              </h2>
            </div>

            <div className="mt-14 grid gap-5 md:grid-cols-2">
              {[
                {
                  n: '01',
                  icon: LanguagesIcon,
                  title: 'Answers in your own script',
                  body: 'Ask in Tamil and the answer comes back in Tamil, not translated English. Vidya keeps your language and script all the way through the explanation.',
                },
                {
                  n: '02',
                  icon: Sigma,
                  title: 'Shows the working, not just the answer',
                  body: 'Step-by-step solutions with properly typeset formulas, graphs you can zoom into, and reference diagrams for the topic you are studying.',
                },
                {
                  n: '03',
                  icon: BookOpenCheck,
                  title: 'Follows the NCERT syllabus',
                  body: 'Tuned on NCERT-style questions for Classes 6–12. Switch between Learn, Practice and Revise, and pitch answers at school, JEE/NEET or advanced level.',
                },
                {
                  n: '04',
                  icon: Timer,
                  title: 'Focus Lab between chapters',
                  body: 'Sixty-second warm-ups in mental maths, number patterns, memory, science facts and logic. A quick reset before you get back to studying.',
                },
              ].map(({ n, icon: Icon, title, body }) => (
                <article key={n} className="rounded-3xl border border-line bg-surface p-7 sm:p-9 shadow-card flex flex-col gap-6">
                  <div className="flex items-center justify-between">
                    <span className="w-11 h-11 rounded-2xl bg-saffron-soft text-saffron-ink inline-flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </span>
                    <span className="font-mono text-[13px] text-muted">{n}</span>
                  </div>
                  <div>
                    <h3 className="text-[22px] font-medium tracking-[-0.01em] text-ink">{title}</h3>
                    <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ───────────── Languages ───────────── */}
        <section id="languages" className="px-4 sm:px-6 py-24 scroll-mt-16">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-end">
              <div>
                <Eyebrow>Languages</Eyebrow>
                <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                  {LANGUAGES.length} languages. {SCRIPT_COUNT} scripts. One tutor.
                </h2>
              </div>
              <p className="text-[17px] leading-relaxed text-ink-2 max-w-[520px]">
                Most students in India think in one language and are taught in another. Vidya meets them where they
                are, from Devanagari to Tamil, Bengali to Gurmukhi.
              </p>
            </div>

            <ul className="mt-14 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {LANGUAGES.map((l) => (
                <li key={l.name}>
                  <Link
                    href={`/playground?lang=${l.name}`}
                    className="group h-full flex flex-col justify-between gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 hover:border-line-strong hover:shadow-card transition-all"
                  >
                    <span lang={l.bcp47} className="font-display text-[34px] sm:text-[40px] leading-none text-ink">
                      {l.native}
                    </span>
                    <span className="flex items-center justify-between text-[14px] text-muted">
                      <span>
                        {l.name} · {l.script}
                      </span>
                      <ArrowRight className="w-4 h-4 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </span>
                  </Link>
                </li>
              ))}
              <li className="rounded-3xl border border-dashed border-line-strong p-5 sm:p-6 flex flex-col justify-between gap-6">
                <span lang="ur" className="font-display text-[34px] sm:text-[40px] leading-none text-muted">اردو</span>
                <span className="text-[14px] text-muted">Urdu · in evaluation</span>
              </li>
            </ul>
          </div>
        </section>

        {/* ───────────── Benchmark ───────────── */}
        <section id="benchmark" className="px-4 sm:px-6 py-24 border-t border-line bg-bg-subtle scroll-mt-16">
          <div className="mx-auto max-w-[1200px] grid gap-14 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <Eyebrow>Benchmark</Eyebrow>
              <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                Measured, not just claimed
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-ink-2 max-w-[520px]">
                We tested Vidya 1.7B on 64 NCERT-style STEM questions across 8 writing systems. It is our own internal
                benchmark, so we publish the method, the failures and sample outputs in full. Maths reasoning is where a
                small model struggles most, and the numbers show it.
              </p>
              <div className="mt-10 flex items-end gap-4">
                <span className="font-display text-[88px] leading-none tracking-[-0.03em] text-ink">93.3%</span>
                <span className="pb-3 text-[15px] text-muted leading-snug">
                  overall accuracy
                  <br />
                  64 questions · v1.0
                </span>
              </div>
              <a
                href={LINKS.benchmark}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-1.5 text-[16px] text-indigo hover:underline underline-offset-4"
              >
                Read the full benchmark report
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                <h3 className="flex items-center gap-2 text-[15px] font-medium text-ink mb-6">
                  <LineChart className="w-4 h-4 text-saffron" /> By subject
                </h3>
                <div className="flex flex-col gap-5">
                  {SUBJECT_SCORES.map((s) => (
                    <ScoreBar key={s.label} {...s} />
                  ))}
                </div>
              </div>
              <div className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                <h3 className="flex items-center gap-2 text-[15px] font-medium text-ink mb-6">
                  <LanguagesIcon className="w-4 h-4 text-saffron" /> By language
                </h3>
                <div className="flex flex-col gap-5">
                  {LANGUAGE_SCORES.map((s) => (
                    <ScoreBar key={s.label} {...s} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────────── Open source ───────────── */}
        <section id="open-source" className="px-4 sm:px-6 py-24 scroll-mt-16">
          <div className="mx-auto max-w-[1200px]">
            <div className="max-w-[720px]">
              <Eyebrow>Open source</Eyebrow>
              <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                Small enough to run anywhere. Open for everyone.
              </h2>
            </div>

            <div className="mt-14 grid gap-5 lg:grid-cols-3">
              {[
                {
                  icon: HuggingFaceIcon,
                  title: 'Open weights, MIT licence',
                  body: 'The model, the code and the benchmark are all public. Schools, researchers and builders can inspect, adapt and deploy Vidya freely.',
                },
                {
                  icon: Cpu,
                  title: 'Runs on an ordinary laptop',
                  body: 'At 1.7B parameters, the quantised model is about 1.1 GB. It runs offline with Ollama, which matters wherever internet is patchy.',
                },
                {
                  icon: Lock,
                  title: 'No account, no profile',
                  body: 'Start learning without signing up. Your conversation is saved only in your own browser, and you can clear it any time.',
                },
              ].map(({ icon: Icon, title, body }) => (
                <article key={title} className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                  <span className="w-11 h-11 rounded-2xl bg-bg-subtle border border-line inline-flex items-center justify-center text-ink">
                    <Icon className="w-5 h-5" />
                  </span>
                  <h3 className="mt-6 text-[20px] font-medium tracking-[-0.01em]">{title}</h3>
                  <p className="mt-3 text-[16px] leading-relaxed text-ink-2">{body}</p>
                </article>
              ))}
            </div>

            <div className="mt-5 rounded-3xl bg-[#14152b] text-[#e9e7f2] p-6 sm:p-8 font-mono text-[13px] sm:text-[14px] leading-7 overflow-x-auto shadow-float">
              <p className="text-[#8e90ad]"># Run Vidya offline, using the GGUF and Modelfile from the repo</p>
              <p>
                <span className="text-[#ff9a55]">$</span> ollama create vidya -f Modelfile
              </p>
              <p>
                <span className="text-[#ff9a55]">$</span> ollama run vidya{' '}
                <span className="text-[#8fe3d6]">&quot;प्रकाश संश्लेषण क्या है?&quot;</span>
              </p>
            </div>
          </div>
        </section>

        {/* ───────────── Creator ───────────── */}
        <section className="px-4 sm:px-6 pb-24">
          <div className="mx-auto max-w-[1200px] rounded-3xl border border-line bg-surface p-7 sm:p-10 shadow-card grid gap-8 md:grid-cols-[auto_1fr_auto] md:items-center">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-saffron to-indigo text-white font-display text-[34px] flex items-center justify-center">
              VJ
            </div>
            <div>
              <p className="text-[13px] uppercase tracking-[0.14em] text-muted">Built by</p>
              <h2 className="mt-1 text-[24px] font-medium tracking-[-0.01em]">Vedant Jadhav</h2>
              <p className="mt-2 text-[16px] leading-relaxed text-ink-2 max-w-[640px]">
                Machine learning engineer working on multilingual and domain-specific language models. B.Tech in AI
                &amp; ML, Pimpri Chinchwad University, Pune. Vidya is his effort to make good tutoring available to
                every Indian student, in their own language.
              </p>
            </div>
            <div className="flex gap-2">
              <a
                href={LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-4 rounded-full border border-line-strong text-[15px] hover:border-ink-2"
              >
                <GitHubIcon /> GitHub
              </a>
              <a
                href={LINKS.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 h-11 px-4 rounded-full border border-line-strong text-[15px] hover:border-ink-2"
              >
                <LinkedInIcon /> LinkedIn
              </a>
            </div>
          </div>
        </section>

        {/* ───────────── CTA ───────────── */}
        <section className="px-4 sm:px-6 pb-24">
          <div className="relative mx-auto max-w-[1200px] overflow-hidden rounded-[32px] border border-line bg-surface px-6 py-20 text-center">
            <div className="absolute inset-0 cta-glow opacity-70 pointer-events-none" aria-hidden="true" />
            <div className="relative flex flex-col items-center">
              <Brain className="w-7 h-7 text-saffron" />
              <h2 className="mt-5 font-display text-[40px] sm:text-[60px] leading-[1.04] tracking-[-0.02em] max-w-[760px] text-balance">
                Your next doubt, answered in your language
              </h2>
              <p className="mt-5 text-[17px] text-ink-2 max-w-[520px]">
                Free to use. No sign-up. Ask your first question in under ten seconds.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <Link
                  href="/playground"
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-btn text-btn-ink text-[16px] font-medium hover:bg-btn-hover transition-colors"
                >
                  Open the playground
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/focus"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-line-strong bg-surface text-[16px] hover:border-ink-2 transition-colors"
                >
                  Try Focus Lab
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
