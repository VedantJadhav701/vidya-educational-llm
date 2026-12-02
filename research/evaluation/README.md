# Vidya evaluation protocol (v2)

This folder holds the reproducible evaluation behind the Vidya technical report. It replaces the
v1.0 "Vidya Multilingual Educational Benchmark" (`local/benchmarks/`), whose 93.3% figure came from
a keyword checklist: every answer started at 10/10, language quality was never measured, and
the lowest reachable score was about 5/10. v1.0 numbers must not be cited as accuracy.

## What we measure

| Suite | Benchmarks | Metric | Scoring |
|---|---|---|---|
| `mcq` | ARC-Challenge-Indic, MMLU-Indic (Sarvam), Belebele, ParamBench (`indicparam`) | accuracy | log-likelihood of each option, 0-shot, no chat template |
| `gen` | GSM8K-Indic (Sarvam) | exact match, script fidelity | greedy decoding, chat template, question only (no instruction) |
| planned | MILU (gated), NCERT-v2 (Vidya's own, rebuilt with answer keys and an independent judge) | | |

**Script fidelity** is the share of the answer's letters written in the question's own script
(maths, digits and single-letter variables excluded). It tests the product claim that Vidya
answers in the student's language.

## Languages

Vidya's fine-tuning data (102,330 conversations) covers **en, hi, ta, ne, ur, ks, mai, doi, mr, te, bn**.
Kannada, Malayalam, Gujarati and Punjabi do **not** appear in it; those are reported separately as
zero-shot transfer. Kashmiri has no public benchmark yet and is covered only by NCERT-v2.

| Language | In training data | ARC/MMLU/GSM8K-Indic | Belebele | ParamBench |
|---|---|---|---|---|
| English, Hindi, Marathi, Bengali, Tamil, Telugu | yes | yes | yes | Marathi |
| Maithili, Dogri | yes | – | – | yes |
| Nepali | yes | – | yes | yes |
| Urdu | yes | – | yes | – |
| Kashmiri | yes | – | – | – |
| Kannada, Malayalam, Gujarati, Punjabi | **no** | yes | yes | Gujarati |

## Models

See `models.yaml`: Vidya, its base model (Qwen3-1.7B, the key comparison), Indic small models
(Sarvam-1, Param-1), general small models (Gemma, Llama 3.2, Qwen2.5) and Qwen3-8B as a ceiling.
Base models without a chat template are reported on `mcq` only.

## Controls

* Identical prompts, decoding and seed (1234) for every model; bf16 weights; vLLM backend.
* Exact package versions and GPU recorded per run (`env.json`), container digest in `IMAGE_DIGEST`.
* Every model output is logged (`--log_samples`) so any score can be audited item by item.
* Contamination: 13-gram and 8-gram overlap between the training data and every test set
  (`tools/contamination.py`), reported per benchmark and language.
* Scoring code is unit-tested (`tests/`), including Indian-script digits and Indian number grouping.

## Running (AMD MI300X)

```bash
SCRATCH=/mnt/scratch HF_TOKEN=hf_... bash research/evaluation/setup_mi300x.sh
docker exec vidya-eval python research/evaluation/tools/run_suite.py --limit 5     # smoke test
docker exec vidya-eval python research/evaluation/tools/run_suite.py               # full run, resumable
docker exec vidya-eval python research/evaluation/tools/contamination.py --train /scratch/data/train.jsonl
docker exec vidya-eval python research/evaluation/tools/aggregate.py
```

Gated models (Gemma, Llama) and MILU need `HF_TOKEN` from an account that accepted their licences.

## Regenerating task files

Task YAMLs in `tasks/vidya_indic/` are generated: edit `tools/generate_tasks.py`, then run it.
