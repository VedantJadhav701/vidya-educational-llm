# Related work: notes for the Vidya technical report

Collected December 2026. Numbers quoted here are as reported by their authors; we re-run every
baseline ourselves under one protocol rather than copying published scores.

## Indic benchmarks

- **MILU** (AI4Bharat & IBM Research India; NAACL 2025). ~80k multiple-choice questions from Indian
  regional and state exams, 11 languages (bn, gu, hi, kn, ml, mr, or, pa, ta, te, en), 41–42 subjects.
  Gated, CC BY 4.0. Best reported model GPT-4o at 72–74%; models do worse on culture-specific domains
  than STEM, and open multilingual models beat language-specific fine-tunes.
  https://arxiv.org/abs/2411.02538 · https://huggingface.co/datasets/ai4bharat/MILU
- **Sarvam indic-evals** (Sarvam AI, 2024). Translations of ARC-Challenge, MMLU, BoolQ, TriviaQA and
  GSM8K into 10 Indic languages (plus romanised variants for some). Used in the Sarvam-1 report.
  https://huggingface.co/collections/sarvamai/indic-evals-67196d8d0edc751606d8b2e9
- **GSM8K-Indic** (`sarvamai/gsm8k-indic`). Grade-school maths in 10 Indic languages, native and
  romanised; gold answers from the English originals.
  https://evalscope.readthedocs.io/en/latest/benchmarks/gsm8k_indic.html
- **IndicMMLU-Pro** (Jajee et al., 2025; GEM 2026). MMLU-Pro translated into 9 Indic languages with
  IndicTrans2 and back-translation filtering. https://arxiv.org/abs/2501.15747
- **Belebele** (Meta, 2023). FLORES-based reading comprehension in 122 language variants, including
  Nepali and Urdu (no Maithili, Dogri or Kashmiri). Built into lm-evaluation-harness.
- **ParamBench / indicparam** (BharatGen). Includes Maithili, Dogri, Nepali, Marathi and Gujarati,
  which makes it the only standard benchmark we found covering Maithili and Dogri. Built into
  lm-evaluation-harness.
- **NCERT/SCERT high-school maths in six languages** (Kumar & Roy, IIT Kanpur; AACL 2026). Class 11
  textbook problems in en, hi, ur, bn, gu, ml; reports reasoning and regional-language failures.
  The closest published NCERT-grounded benchmark. https://aclanthology.org/2026.aacl-short.14.pdf
- **IndicEval** (2026). UPSC, JEE and NEET questions in English and Hindi. https://arxiv.org/html/2602.16467
- **GanitBench** (2025). English–Hindi maths for vision-language models from JEE Advanced and CBSE
  Class 10/12. https://arxiv.org/pdf/2508.03737

## Comparable models

- **Qwen3-1.7B** (Alibaba; Qwen3 technical report, 2025). Vidya's base model. The report states
  Qwen3-1.7B-Base performs roughly on par with Qwen2.5-3B-Base. https://arxiv.org/abs/2505.09388
- **Sarvam-1** (Sarvam AI, 2024). 2B base model trained for 10 Indic languages. The model card's
  translated-benchmark numbers differ between revisions (e.g. MMLU 38.22 vs 44.44), and an
  independent 2026 review notes these are developer-reported only.
  https://huggingface.co/sarvamai/sarvam-1 · https://arxiv.org/pdf/2608.11891
- **Param-1 2.9B** (BharatGen, 2025). Trained from scratch on Hindi and English only.
  https://arxiv.org/abs/2507.13390
- **Gemma 2/3, Llama 3.2, Qwen2.5** small instruct models: standard multilingual baselines.

## Method references

- n-gram contamination analysis as in the GPT-3 (13-gram) and Llama 2 reports.
- MGSM (Shi et al., 2022) for multilingual chain-of-thought maths. https://arxiv.org/abs/2210.03057

## Gaps Vidya can fill

1. No public benchmark tests **NCERT science** (not just maths) across many Indian languages.
2. No public benchmark covers **Kashmiri** for STEM education, and Maithili/Dogri only via ParamBench.
3. Published Indic results rarely report whether a model **answers in the user's language**;
   our script-fidelity metric measures it directly.
