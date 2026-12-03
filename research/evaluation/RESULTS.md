# Vidya-4B v1: benchmark results

Zero-shot, lm-evaluation-harness 0.4.13, bf16, one AMD MI300X. Scores are accuracy (%) unless noted; the best score in each row is in bold. Standard errors are in `results.csv` (about ±0.1–0.6 for averages, ±0.4–1.7 per language).

## Average across languages

| Benchmark | Items | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| MILU | 75,083 | 52.6 | **53.4** | 49.4 | 42.5 | 26.4 | 29.0 |
| MMLU-Indic | 140,420 | 50.2 | **51.6** | 47.2 | 42.9 | 24.5 | 28.8 |
| ARC-Challenge-Indic | 11,497 | 39.1 | **40.8** | 37.0 | 38.7 | 31.8 | 28.4 |
| Belebele (Indic) | 10,800 | 74.6 | **76.7** | 67.6 | 54.1 | 26.1 | 29.5 |
| ParamBench | 5,640 | 33.7 | **34.0** | 29.2 | 28.8 | 25.4 | 25.1 |
| GSM8K-Indic | 13,190 | **82.0** | 81.7 | 77.4 | — | — | 7.9 |
| Script fidelity (GSM8K-Indic) | 13,190 | **99.4** | 99.1 | 99.3 | — | — | 67.9 |

Model sizes: Vidya-4B v1 8B (4B effective) (ours); Gemma 4 E4B-it 8B (4B effective) (base of Vidya-4B); Qwen3.5-4B 4B; Sarvam-1 2B (base model); Sarvam-2B v0.5 2B (base model); Param-1-2.9B-Instruct 2.9B (English and Hindi only).
Sarvam-1 and Sarvam-2B v0.5 are base (pre-trained) models, so they are scored on the multiple-choice benchmarks only; GSM8K-Indic needs a chat model.

## MILU by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | 61.5 | 62.0 | **64.0** | 47.1 | 26.5 | 40.0 |
| Bengali | 53.5 | **54.4** | 49.6 | 42.2 | 26.4 | 26.7 |
| Gujarati | 50.5 | **51.2** | 48.4 | 42.4 | 26.0 | 26.6 |
| Hindi | 57.6 | **58.2** | 50.6 | 43.1 | 26.8 | 33.3 |
| Kannada | 51.6 | **52.2** | 48.7 | 43.8 | 26.0 | 28.0 |
| Malayalam | 51.0 | **51.9** | 46.9 | 42.3 | 25.9 | 27.2 |
| Marathi | 52.3 | **53.2** | 46.5 | 40.9 | 25.9 | 29.1 |
| Punjabi | 50.4 | **51.7** | 47.2 | 43.4 | 26.9 | 25.6 |
| Tamil | 49.4 | **50.3** | 46.6 | 39.1 | 27.3 | 26.4 |
| Telugu | 48.2 | **48.5** | 45.0 | 40.4 | 26.3 | 27.1 |

## MMLU-Indic by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | 67.9 | 68.3 | **73.1** | 48.9 | 25.8 | 42.7 |
| Bengali | 49.8 | **50.7** | 46.6 | 42.2 | 24.0 | 26.7 |
| Gujarati | 48.7 | **50.2** | 44.8 | 42.9 | 24.5 | 24.5 |
| Hindi | 52.4 | **54.1** | 49.3 | 44.1 | 24.5 | 34.9 |
| Kannada | 46.5 | **48.4** | 44.1 | 42.2 | 24.3 | 26.9 |
| Malayalam | 47.8 | **48.8** | 43.3 | 41.3 | 24.0 | 26.0 |
| Marathi | 49.7 | **50.9** | 44.4 | 43.6 | 24.2 | 28.0 |
| Punjabi | 46.5 | **47.9** | 43.9 | 41.2 | 24.5 | 24.3 |
| Tamil | 45.5 | **46.7** | 40.9 | 40.3 | 24.7 | 27.0 |
| Telugu | 47.7 | **49.7** | 41.7 | 41.9 | 24.7 | 26.6 |

## ARC-Challenge-Indic by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | 54.3 | **56.3** | 54.0 | 50.8 | 41.3 | 45.6 |
| Bengali | 37.5 | **38.8** | 37.7 | 38.3 | 30.5 | 25.9 |
| Gujarati | 39.6 | **41.0** | 36.2 | 39.3 | 31.6 | 25.2 |
| Hindi | 40.6 | **42.7** | 37.6 | 39.2 | 32.3 | 32.3 |
| Kannada | 35.8 | **36.3** | 33.7 | 34.3 | 28.1 | 24.6 |
| Malayalam | 37.7 | **39.5** | 34.0 | 36.9 | 31.0 | 28.7 |
| Marathi | 34.7 | **37.7** | 35.6 | 35.7 | 31.7 | 25.4 |
| Punjabi | 33.7 | 35.7 | 32.5 | **38.4** | 31.1 | 24.3 |
| Tamil | 39.6 | **40.4** | 33.8 | 36.6 | 30.1 | 26.6 |
| Telugu | 37.4 | **39.7** | 34.5 | 37.4 | 30.4 | 25.0 |

## Belebele (Indic) by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | 91.7 | **92.2** | 89.0 | 67.4 | 28.6 | 53.0 |
| Bengali | 76.7 | **79.6** | 69.2 | 56.0 | 23.4 | 26.3 |
| Gujarati | 71.9 | **74.6** | 62.3 | 57.6 | 27.7 | 22.1 |
| Hindi | 73.4 | **75.3** | 67.9 | 58.9 | 24.1 | 38.8 |
| Kannada | 73.1 | **77.1** | 68.7 | 60.1 | 25.9 | 26.3 |
| Malayalam | 73.8 | **75.3** | 68.0 | 57.0 | 27.7 | 28.9 |
| Marathi | 74.8 | **76.8** | 66.6 | 61.8 | 27.4 | 26.2 |
| Nepali | 71.0 | **72.2** | 61.8 | 37.0 | 26.3 | 27.9 |
| Punjabi | 73.3 | **75.2** | 66.3 | 55.3 | 25.0 | 23.3 |
| Tamil | 72.9 | **75.2** | 63.8 | 58.4 | 27.8 | 27.4 |
| Telugu | 68.4 | **69.9** | 61.7 | 53.7 | 27.9 | 29.0 |
| Urdu | 74.7 | **76.6** | 66.6 | 26.6 | 21.6 | 25.2 |

## ParamBench by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| Dogri | 37.4 | **38.1** | 31.0 | 27.6 | 25.1 | 27.0 |
| Gujarati | 28.6 | **29.9** | 27.2 | 25.6 | 24.4 | 25.3 |
| Maithili | 31.5 | **31.7** | 26.9 | 31.6 | 26.7 | 23.2 |
| Marathi | **38.6** | 37.9 | 32.2 | 31.2 | 25.9 | 25.7 |
| Nepali | **32.4** | **32.4** | 28.7 | 27.8 | 25.0 | 24.5 |

## GSM8K-Indic by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | 83.3 | 83.1 | **85.7** | — | — | 44.6 |
| Bengali | **81.8** | 79.3 | 79.2 | — | — | 2.4 |
| Gujarati | **82.9** | 82.1 | 74.8 | — | — | 0.3 |
| Hindi | **83.2** | **83.2** | 80.6 | — | — | 21.1 |
| Kannada | 81.4 | **82.4** | 76.8 | — | — | 1.4 |
| Malayalam | **80.4** | **80.4** | 75.7 | — | — | 2.4 |
| Marathi | **82.0** | 81.3 | 76.3 | — | — | 2.6 |
| Punjabi | 80.0 | **80.7** | 73.7 | — | — | 0.9 |
| Tamil | **82.2** | 81.8 | 75.9 | — | — | 2.0 |
| Telugu | **82.7** | 82.5 | 75.6 | — | — | 1.4 |

## Script fidelity (GSM8K-Indic) by language

| Language | Vidya-4B v1 | Gemma 4 E4B-it | Qwen3.5-4B | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|
| English | **100.0** | **100.0** | **100.0** | — | — | **100.0** |
| Bengali | **99.3** | 99.0 | **99.3** | — | — | 61.2 |
| Gujarati | **99.7** | 99.3 | 99.5 | — | — | 2.6 |
| Hindi | **99.3** | 98.9 | 98.6 | — | — | 98.8 |
| Kannada | 97.0 | 98.8 | **99.6** | — | — | 38.6 |
| Malayalam | **99.8** | 99.2 | 99.3 | — | — | 73.9 |
| Marathi | **99.8** | 98.9 | 99.3 | — | — | 98.9 |
| Punjabi | **99.5** | 98.6 | 98.9 | — | — | 49.3 |
| Tamil | **99.8** | 99.4 | 99.5 | — | — | 86.6 |
| Telugu | **99.8** | 99.2 | 99.2 | — | — | 69.0 |
