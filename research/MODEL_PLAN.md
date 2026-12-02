# Vidya-4B: model and data plan

Status: proposal, December 2026. Grounded in the Vidya 1.7B evaluation (protocol v2) and the
papers listed at the end.

## 1. Goal and honest targets

"Beat every benchmark" is not achievable in a literal sense: larger models (Gemma 4 31B,
Sarvam 105B, GPT-class systems) will stay ahead on general knowledge, and a 4B model cannot
out-know a 30B one. What a focused 4B model *can* do:

| Target | How we measure it |
|---|---|
| Best open model at ≤4B on Indic STEM | MILU (STEM domains), ARC-Challenge-Indic, GSM8K-Indic, our NCERT-v2 |
| No regression vs its own base model on general benchmarks | MMLU-Indic, Belebele; English MMLU as a guard |
| ≥98% script fidelity in every supported language | `script_fidelity` metric |
| Clearly better than Vidya 1.7B everywhere | Same harness, same settings |

Every claim is reported against baselines re-run under one protocol, never against
developer-reported numbers.

## 2. What the 1.7B evaluation taught us

* Strength: in-language answers (99.6–99.9% script fidelity in trained languages).
* Weakness: knowledge in Indic languages (MMLU-Indic 31–35%, ARC-Indic ~27–31%, chance 25%),
  maths outside English (Hindi 41% vs English 61%).
* Languages with no training data (kn, ml, gu, pa) are weakest everywhere.
* Training data issues: ~8.3% of records come from generator bugs (unfilled "concept N"
  templates, answers pasted into the question field) and teach "please provide the question";
  46% of every answer is English `<think>` text; no answer verification was done.

## 3. Base model: decide by bake-off, not by reputation

Candidates (all verified on Hugging Face):

| Model | Released | Why consider it |
|---|---|---|
| `Qwen/Qwen3.5-4B` | Feb 2026 | Newest Qwen; broad language coverage; Apache 2.0 |
| `google/gemma-4-E4B-it` | Mar 2026 | Newest Gemma small model; Gemma family is strong multilingually |
| `Qwen/Qwen3-4B-Instruct-2507` | Aug 2025 | Mature, widely used, direct upgrade from Vidya's lineage |
| `google/gemma-3-4b-it` | Feb 2025 | Established multilingual baseline |
| `nvidia/Nemotron-4-Mini-Hindi-4B-Instruct` | Oct 2024 | Hindi-specialised reference only (bilingual) |

Run each through the existing harness (~40 min each on MI300X). Pick the base with the best
Indic STEM scores and script fidelity; licence must allow commercial use.

## 4. Data: three tiers

### Tier 1: gold evaluation set (never trained on)
* NCERT-v2: original questions written against the NCERT syllabus (Classes 6–12, Maths,
  Physics, Chemistry, Biology), each with a verified answer key, in every supported language.
* Human-verified by subject teachers / native speakers; split into dev (for decisions) and a
  sealed test set (for the report only).
* Decontaminated against all training data with `tools/contamination.py`.

### Tier 2: gold training seed (small, perfect)
* ~2–5k examples per language, human-checked, covering every chapter and question type.
* Follows LIMA / AlpaGasus / Deita: a small, very clean, diverse set teaches format and style
  better than a large noisy one.

### Tier 3: verified synthetic scale data
1. **Clean the existing 102k**: drop generator-bug records (placeholders, answer-in-question,
   "please provide" replies), exact and near duplicates.
2. **Verify answers**: for every question with a checkable answer, sample several solutions
   from a strong teacher (e.g. Qwen3-32B / Gemma 4 31B on the MI300X), keep only those whose
   final answer agrees with the reference and the majority (OpenMathInstruct-2: answer
   matching is sufficient at scale; teacher strength matters).
3. **Ground generation in the syllabus**: generate questions from NCERT chapter outlines, not
   free-form, as Updesh does with grounded synthesis.
4. **Use more than one teacher** and keep the best response per prompt (Aya Expanse
   "data arbitrage").
5. **Add the missing languages** (Kannada, Malayalam, Gujarati, Punjabi): translate verified
   items with IndicTrans2 and keep only those that pass back-translation filtering
   (Airavata: chrF++ ≥ 50); supplement with Updesh / IndicInstruct where licences allow.
6. **Quality-score and select** (Deita / AlpaGasus style), favouring diversity over volume.
7. **Replay general data** (10–20% of the mix) to protect general knowledge.
8. **Decontaminate** every source against every benchmark before training.

### Reasoning traces
Keep reasoning in English with the final answer in the student's language: this improves
both accuracy and language consistency for mid-resource languages (MMATH; Tran et al.). For
low-resource languages add some translated reasoning traces (Barua et al.). Shorten traces
to the minimum that preserves accuracy; we will measure accuracy vs trace length.

## 5. Training recipe (Tülu 3 pattern)

1. **SFT** on Tier 2 + Tier 3. Compare full fine-tuning and LoRA: LoRA forgets less but
   learns less (Biderman et al.); pick by dev-set results, not by default.
2. **Preference tuning (DPO)** on on-policy pairs: correct, in-language answers preferred over
   wrong, off-language or "please provide the question" answers.
3. **RL with verifiable rewards (GRPO/RLVR)** on maths and MCQ items with known answers;
   reward = correctness + script fidelity. This is where small models gain the most on maths
   (Tülu 3, DeepSeek-R1 line, Dang & Ngo).
4. **Merge** the best checkpoints (Aya Expanse) and re-evaluate.

Gate between stages: a stage is kept only if it improves the dev set without regressing any
guard benchmark.

## 5b. How leading ~4B models are actually built

| Model | What drives its scores | What we adopt |
|---|---|---|
| Qwen3 (0.6B–14B) | Strong-to-weak distillation: first train on a large teacher's responses (off-policy), then on-policy logit distillation (student generates, matches teacher logits). Reported to beat RL at a fraction of the compute. | Tonight's SFT on Gemma 4 31B outputs is phase 1. **Round 2: on-policy distillation from Gemma 4 31B.** |
| Gemma 3 / 4 | Logit distillation from a larger Gemma in pre- and post-training; RL; model merging. Gemma3-4B-IT is competitive with Gemma2-27B-IT. | Prefer the Gemma 4 student when scores are close (shared tokenizer with the teacher enables logit distillation). |
| SmolLM3 (3B) | Reasoning mid-training, SFT, APO (stabler DPO), then merging the aligned model with an earlier checkpoint. | Merge v2 with its base (alpha 0.5) as an anti-forgetting variant. |
| Llama-3.1-Minitron 4B | Prune a larger model, then distil. | Not needed: good 4B bases already exist. |

Hyperparameters: a low learning rate is the most reliable protection against forgetting in
domain SFT (Lin et al., 2025); epochs and batch size are tuned together with it.

Round 2 order: on-policy distillation from Gemma 4 31B on the cleaned prompts → APO/DPO on
correctness and script fidelity → short RLVR on maths → merge.

## 6. Evaluation and release

* Same harness as v2 (`research/evaluation`), plus NCERT-v2 and English guard benchmarks.
* Baselines re-run: the chosen base, other 4B candidates, Sarvam-1, Llama-3.2-3B, Vidya 1.7B.
* Contamination report, data card, limitations, and per-language results in the technical report.

## 7. Compute (MI300X, 192 GB)

| Step | Estimate |
|---|---|
| Base-model bake-off (4–5 models) | ~3 h |
| Answer verification of the 102k + new data with a 30B-class teacher (vLLM) | ~0.5–1 day |
| SFT of a 4B model, full fine-tune, ~150M tokens | ~0.5–1 day |
| DPO + GRPO | ~1–2 days |
| Full evaluation | ~2 h |

Estimates; refined after the first runs.

## References

* LIMA (Zhou et al., 2023), "less is more for alignment"; surveyed in https://arxiv.org/abs/2402.05123
* AlpaGasus (Chen et al., 2023): LLM-filtered 9k beats 52k. https://arxiv.org/abs/2307.08701
* Deita (Liu et al., ICLR 2024): automatic data selection, 6k samples. https://iclr.cc/virtual/2024/poster/19215
* Tülu 3 (Lambert et al., 2024): SFT → DPO → RLVR open recipe. https://arxiv.org/abs/2411.15124
* OpenMathInstruct-2 (Toshniwal et al., ICLR 2025): answer-matching filtering, teacher strength, question diversity. https://arxiv.org/abs/2410.01560
* Phi-4-Mini-Reasoning (2025): distillation as mid-training; small curated sets (LIMO, s1K) can hurt a small model. https://arxiv.org/abs/2504.21233
* RL for Reasoning in Small LLMs (Dang & Ngo, 2025): GRPO on a 1.5B model under tight compute. https://arxiv.org/abs/2503.16219
* Aya Expanse (Cohere, 2024): multilingual data arbitrage and model merging. https://arxiv.org/abs/2412.04261
* LoRA Learns Less and Forgets Less (Biderman et al., ICLR 2025). https://arxiv.org/abs/2405.09673
* Updesh (Microsoft, ACL 2026): grounded synthetic instruction data, 13 Indic languages. https://arxiv.org/abs/2509.21294
* Airavata / IndicInstruct (AI4Bharat, 2024): IndicTrans2 translation with back-translation filtering. https://arxiv.org/abs/2401.15006
* Scaling test-time compute for low-resource languages (Tran et al., 2025): reason in English, answer in target language. https://arxiv.org/abs/2504.02890
* Long CoT across languages (Barua et al., 2025). https://arxiv.org/abs/2508.14828
* MMATH (2025): multilingual maths reasoning and language consistency. https://arxiv.org/abs/2505.19126
* Qwen3 technical report (2025): strong-to-weak distillation for small models. https://arxiv.org/abs/2505.09388
* Gemma 3 technical report (2025): logit distillation, post-training recipe. https://arxiv.org/abs/2503.19786
* SmolLM3 (Hugging Face, 2025): SFT, APO and model merging at 3B. https://huggingface.co/blog/smollm3
* Minitron (NVIDIA, 2024): pruning and distillation to 4B. https://arxiv.org/abs/2408.11796
* REOPOLD (2026): on-policy distillation vs RL sample efficiency. https://arxiv.org/abs/2603.11137
* SFT doesn't always hurt general capabilities (Lin et al., 2025): low LR limits forgetting. https://arxiv.org/abs/2509.20758
* Indic benchmarks: see `research/related_work.md`.
