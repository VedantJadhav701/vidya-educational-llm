import Link from 'next/link';
import {
  ArrowRight,
  BookOpenCheck,
  Brain,
  Download,
  Languages as LanguagesIcon,
  LineChart,
  Sigma,
  Timer,
} from 'lucide-react';
import SiteHeader from '@/components/site/SiteHeader';
import SiteFooter from '@/components/site/SiteFooter';
import { KolamMotif, LogoMark } from '@/components/brand/Brand';
import { LANGUAGES, SCRIPT_COUNT } from '@/lib/languages';

const MODEL_URL = 'https://huggingface.co/vedantjadhav701/Vidya-4B-v1';

const MODEL_STATS = [
  { value: '82.0%', label: 'GSM8K-Indic maths accuracy, 10 languages' },
  { value: '99.4%', label: "Answers written in the student's script" },
  { value: '4B', label: 'Effective parameters, open weights' },
  { value: '14', label: 'Languages benchmarked, including English' },
];

const USAGE_SNIPPET = `from transformers import AutoModelForCausalLM, AutoTokenizer
import torch

tok = AutoTokenizer.from_pretrained("vedantjadhav701/Vidya-4B-v1")
model = AutoModelForCausalLM.from_pretrained(
    "vedantjadhav701/Vidya-4B-v1", dtype=torch.bfloat16, device_map="auto")

messages = [{"role": "user", "content": "प्रकाश संश्लेषण क्या है? सरल शब्दों में समझाइए।"}]
inputs = tok.apply_chat_template(messages, add_generation_prompt=True,
                                 return_tensors="pt", return_dict=True).to(model.device)
out = model.generate(**inputs, max_new_tokens=1024)
print(tok.decode(out[0][inputs["input_ids"].shape[-1]:], skip_special_tokens=True))`;

// Public benchmarks, zero-shot, averaged across languages (research/evaluation/RESULTS.md).
const BENCH_MODELS = ['Vidya-4B', 'Sarvam-1', 'Param-1', 'Qwen3.5-4B'] as const;
const BENCH_NOTES: Record<(typeof BENCH_MODELS)[number], string> = {
  'Vidya-4B': 'ours',
  'Sarvam-1': '2B',
  'Param-1': '2.9B',
  'Qwen3.5-4B': '4B',
};
const BENCHMARKS: { name: string; what: string; scores: (number | null)[] }[] = [
  { name: 'GSM8K-Indic', what: 'Maths word problems', scores: [82.0, null, 7.9, 77.4] },
  { name: 'MILU', what: 'Indian knowledge, exam-style', scores: [52.6, 42.5, 29.0, 49.4] },
  { name: 'MMLU-Indic', what: '57 school & college subjects', scores: [50.2, 42.9, 28.8, 47.2] },
  { name: 'Belebele', what: 'Reading comprehension', scores: [74.6, 54.1, 29.5, 67.6] },
  { name: 'ARC-Indic', what: 'School science reasoning', scores: [39.1, 38.7, 28.4, 37.0] },
  { name: 'ParamBench', what: 'Indian cultural & domain knowledge', scores: [33.7, 28.8, 25.1, 29.2] },
];

const MATHS_BY_LANGUAGE = [
  { label: 'Hindi', value: 83.2 },
  { label: 'Gujarati', value: 82.9 },
  { label: 'Telugu', value: 82.7 },
  { label: 'Tamil', value: 82.2 },
  { label: 'Marathi', value: 82.0 },
  { label: 'Bengali', value: 81.8 },
  { label: 'Kannada', value: 81.4 },
  { label: 'Malayalam', value: 80.4 },
  { label: 'Punjabi', value: 80.0 },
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
            <Link
              href="/#model"
              className="animate-rise inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 backdrop-blur pl-1.5 pr-3.5 py-1.5 text-[14px] text-ink-2 hover:text-ink shadow-card"
            >
              <span className="rounded-full bg-saffron-soft text-saffron-ink px-2.5 py-0.5 text-[12px] font-medium">New</span>
              Vidya-4B v1 is here, with open weights
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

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
              <Link
                href="/#languages"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-full border border-line-strong bg-surface text-ink text-[16px] hover:border-ink-2 transition-colors"
              >
                <LanguagesIcon className="w-4 h-4" />
                See all languages
              </Link>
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

        {/* ───────────── Model ───────────── */}
        <section id="model" className="px-4 sm:px-6 py-24 border-t border-line scroll-mt-16">
          <div className="mx-auto max-w-[1200px]">
            <div className="max-w-[760px]">
              <Eyebrow>The model</Eyebrow>
              <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                Vidya-4B v1
              </h2>
              <p className="mt-6 text-[17px] leading-relaxed text-ink-2">
                A 4B-parameter open-weight model that explains NCERT Maths and Science step by step, in the student&apos;s
                own language and script. Built on Gemma 4 E4B and fine-tuned on 85,947 cleaned and independently
                checked tutoring conversations.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-3">
                <Link
                  href="/playground"
                  className="inline-flex items-center justify-center gap-2 h-12 px-7 rounded-full bg-btn text-btn-ink text-[16px] font-medium hover:bg-btn-hover transition-colors"
                >
                  Try it in the playground
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={MODEL_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 h-12 px-6 rounded-full border border-line-strong bg-surface text-[16px] hover:border-ink-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download weights
                  <span className="rounded-full bg-bg-subtle px-2 py-0.5 text-[12px] text-muted">Apache 2.0</span>
                </a>
              </div>
            </div>

            <dl className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-3xl border border-line bg-line">
              {MODEL_STATS.map((s) => (
                <div key={s.label} className="bg-surface p-6 sm:p-7">
                  <dt className="text-[14px] text-muted leading-snug">{s.label}</dt>
                  <dd className="mt-3 font-display text-[40px] sm:text-[48px] leading-none tracking-[-0.02em] text-ink">
                    {s.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
              <figure className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                <figcaption className="flex items-center gap-2 text-[13px] font-medium uppercase tracking-[0.14em] text-muted">
                  <Sigma className="w-4 h-4 text-saffron" /> A real answer · Tamil
                </figcaption>
                <p lang="ta" className="mt-5 rounded-2xl bg-bg-subtle px-4 py-3 text-[15px] text-ink">
                  ஒரு செவ்வகத்தின் நீளம் 12 செ.மீ, அகலம் 5 செ.மீ. அதன் பரப்பளவு என்ன?
                </p>
                <div lang="ta" className="mt-4 space-y-2 text-[15px] leading-relaxed text-ink-2">
                  <p className="font-medium text-ink">சூத்திரம்:</p>
                  <p>பரப்பளவு = நீளம் × அகலம்</p>
                  <p>பரப்பளவு = 12 × 5</p>
                  <p>பெருக்கல் விதியின்படி, 12 × 5 = 60 ஆகும்.</p>
                  <p>எனவே, செவ்வகத்தின் பரப்பளவு 60 சதுர சென்டிமீட்டர் ஆகும்.</p>
                </div>
                <p className="mt-5 text-[13px] text-muted">
                  &ldquo;A rectangle is 12 cm long and 5 cm wide. What is its area?&rdquo; Excerpt of Vidya-4B&apos;s answer;
                  wording unchanged, formatting simplified.
                </p>
              </figure>

              <div className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                <h3 className="flex items-center gap-2 text-[15px] font-medium text-ink">
                  <BookOpenCheck className="w-4 h-4 text-saffron" /> How it was built
                </h3>
                <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-ink-2">
                  <li>102,330 synthetic lessons audited: broken maths repaired, garbled and wrong-script answers removed.</li>
                  <li>Every remaining answer checked by an independent model; confidently wrong ones dropped.</li>
                  <li>Fine-tuned with a gentle recipe that keeps what the base model already knows.</li>
                  <li>Evaluated on 256,630 public benchmark questions against other models of its size.</li>
                </ul>
                <p className="mt-6 border-t border-line pt-5 text-[14px] leading-relaxed text-muted">
                  Like any AI tutor, Vidya can make mistakes. Check important answers with your textbook or teacher.
                </p>
              </div>
            </div>

            <details className="mt-6 rounded-3xl border border-line bg-surface shadow-card group">
              <summary className="cursor-pointer list-none px-7 py-5 text-[15px] font-medium text-ink flex items-center justify-between">
                Run it yourself
                <ArrowRight className="w-4 h-4 transition-transform group-open:rotate-90" />
              </summary>
              <pre className="overflow-x-auto border-t border-line px-7 py-5 font-mono text-[13px] leading-relaxed text-ink-2">
                <code>{USAGE_SNIPPET}</code>
              </pre>
            </details>
          </div>
        </section>

        {/* ───────────── Benchmark ───────────── */}
        <section id="benchmark" className="px-4 sm:px-6 py-24 border-t border-line bg-bg-subtle scroll-mt-16">
          <div className="mx-auto max-w-[1200px]">
            <div className="grid gap-14 lg:grid-cols-[1fr_1.15fr]">
              <div>
                <Eyebrow>Benchmark</Eyebrow>
                <h2 className="mt-5 font-display text-[40px] sm:text-[54px] leading-[1.05] tracking-[-0.02em] text-balance">
                  Measured on public benchmarks
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-ink-2 max-w-[520px]">
                  We evaluated Vidya-4B on six public benchmarks, with 256,630 questions across 10 Indian languages and
                  English, and compared it with Indian and open models of up to 4B parameters. Every model was run
                  with the same zero-shot setup on the same hardware.
                </p>
                <div className="mt-10 flex items-end gap-4">
                  <span className="font-display text-[88px] leading-none tracking-[-0.03em] text-ink">82.0%</span>
                  <span className="pb-3 text-[15px] text-muted leading-snug">
                    on GSM8K-Indic maths
                    <br />
                    13,190 problems · 10 languages
                  </span>
                </div>
              </div>

              <div className="rounded-3xl border border-line bg-surface p-7 shadow-card">
                <h3 className="flex items-center gap-2 text-[15px] font-medium text-ink mb-6">
                  <LanguagesIcon className="w-4 h-4 text-saffron" /> Maths accuracy by language
                </h3>
                <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                  {MATHS_BY_LANGUAGE.map((s) => (
                    <ScoreBar key={s.label} {...s} />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-14 rounded-3xl border border-line bg-surface shadow-card">
              <h3 className="flex items-center gap-2 px-7 pt-7 text-[15px] font-medium text-ink">
                <LineChart className="w-4 h-4 text-saffron" /> Compared with models of similar size
              </h3>
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[600px] text-left text-[14px]">
                  <thead>
                    <tr className="border-b border-line text-muted">
                      <th scope="col" className="px-7 py-3 font-medium">Benchmark</th>
                      {BENCH_MODELS.map((m) => (
                        <th key={m} scope="col" className="px-4 py-3 font-medium text-right">
                          <span className={m === 'Vidya-4B' ? 'text-ink' : undefined}>{m}</span>
                          <span className="block text-[12px] font-normal">{BENCH_NOTES[m]}</span>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {BENCHMARKS.map((b) => (
                      <tr key={b.name} className="border-b border-line last:border-0">
                        <th scope="row" className="px-7 py-3.5 font-normal">
                          <span className="text-ink">{b.name}</span>
                          <span className="block text-[12px] text-muted">{b.what}</span>
                        </th>
                        {b.scores.map((s, i) => (
                          <td
                            key={BENCH_MODELS[i]}
                            className={`px-4 py-3.5 text-right font-mono tabular-nums ${
                              i === 0 ? 'bg-saffron/10 text-ink font-medium' : 'text-ink-2'
                            }`}
                          >
                            {s === null ? '—' : s.toFixed(1)}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-7 py-5 border-t border-line text-[13px] leading-relaxed text-muted">
                Accuracy (%), zero-shot, averaged across languages. Vidya-4B is built on Gemma 4 E4B and fine-tuned
                for step-by-step tutoring. Sarvam-1 is a base model, so it is not scored on maths. Param-1 covers
                English and Hindi only.
              </p>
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
                Free to use. No sign-up. Your chats stay on your own device.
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
