# Vidya-4B v1: benchmark results

Zero-shot, lm-evaluation-harness 0.4.13, bf16, one AMD MI300X. Scores are accuracy (%) unless noted; the best score in each row is in bold. Standard errors are in `results.csv` (about ±0.1–0.6 for averages, ±0.4–1.7 per language).

## Average across languages

| Benchmark | Items | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|---|
| MILU | 75,083 | **52.6** | 49.4 | 44.0 | 36.7 | 42.5 | 26.4 | 29.0 |
| MMLU-Indic | 140,420 | **50.2** | 47.2 | 42.2 | 36.5 | 42.9 | 24.5 | 28.8 |
| ARC-Challenge-Indic | 11,497 | **39.1** | 37.0 | 36.2 | 30.0 | 38.7 | 31.8 | 28.4 |
| Belebele (Indic) | 10,800 | **74.6** | 67.6 | 61.4 | 47.9 | 54.1 | 26.1 | 29.5 |
| ParamBench | 5,640 | **33.7** | 29.2 | 29.5 | 27.1 | 28.8 | 25.4 | 25.1 |
| GSM8K-Indic | 13,190 | **82.0** | 77.4 | 67.9 | 41.9 | — | — | 7.9 |
| Script fidelity (GSM8K-Indic) | 13,190 | 99.4 | 99.3 | 95.8 | **99.9** | — | — | 67.9 |

Model sizes: Vidya-4B v1 8B (4B effective) (ours; built on Gemma 4 E4B-it); Qwen3.5-4B 4B; Gemma 3 4B-it 4B; Llama 3.2 3B-Instruct 3B; Sarvam-1 2B (base model); Sarvam-2B v0.5 2B (base model); Param-1-2.9B-Instruct 2.9B (English and Hindi only).
Sarvam-1 and Sarvam-2B v0.5 are base (pre-trained) models, so they are scored on the multiple-choice benchmarks only; GSM8K-Indic needs a chat model.

## MILU by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | 61.5 | **64.0** | 55.6 | 54.5 | 47.1 | 26.5 | 40.0 |
| Bengali | **53.5** | 49.6 | 44.3 | 35.2 | 42.2 | 26.4 | 26.7 |
| Gujarati | **50.5** | 48.4 | 43.3 | 34.7 | 42.4 | 26.0 | 26.6 |
| Hindi | **57.6** | 50.6 | 46.6 | 40.4 | 43.1 | 26.8 | 33.3 |
| Kannada | **51.6** | 48.7 | 41.5 | 33.2 | 43.8 | 26.0 | 28.0 |
| Malayalam | **51.0** | 46.9 | 41.5 | 32.1 | 42.3 | 25.9 | 27.2 |
| Marathi | **52.3** | 46.5 | 43.6 | 35.9 | 40.9 | 25.9 | 29.1 |
| Punjabi | **50.4** | 47.2 | 40.4 | 35.3 | 43.4 | 26.9 | 25.6 |
| Tamil | **49.4** | 46.6 | 42.1 | 33.7 | 39.1 | 27.3 | 26.4 |
| Telugu | **48.2** | 45.0 | 40.8 | 32.1 | 40.4 | 26.3 | 27.1 |

## MMLU-Indic by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | 67.9 | **73.1** | 57.2 | 60.5 | 48.9 | 25.8 | 42.7 |
| Bengali | **49.8** | 46.6 | 41.9 | 35.2 | 42.2 | 24.0 | 26.7 |
| Gujarati | **48.7** | 44.8 | 40.9 | 32.7 | 42.9 | 24.5 | 24.5 |
| Hindi | **52.4** | 49.3 | 44.5 | 39.0 | 44.1 | 24.5 | 34.9 |
| Kannada | **46.5** | 44.1 | 38.9 | 32.6 | 42.2 | 24.3 | 26.9 |
| Malayalam | **47.8** | 43.3 | 38.6 | 31.2 | 41.3 | 24.0 | 26.0 |
| Marathi | **49.7** | 44.4 | 41.0 | 35.1 | 43.6 | 24.2 | 28.0 |
| Punjabi | **46.5** | 43.9 | 38.3 | 32.5 | 41.2 | 24.5 | 24.3 |
| Tamil | **45.5** | 40.9 | 39.5 | 32.5 | 40.3 | 24.7 | 27.0 |
| Telugu | **47.7** | 41.7 | 41.1 | 33.2 | 41.9 | 24.7 | 26.6 |

## ARC-Challenge-Indic by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | 54.3 | 54.0 | **56.7** | 45.6 | 50.8 | 41.3 | 45.6 |
| Bengali | 37.5 | 37.7 | 34.1 | 28.8 | **38.3** | 30.5 | 25.9 |
| Gujarati | **39.6** | 36.2 | 35.7 | 26.6 | 39.3 | 31.6 | 25.2 |
| Hindi | **40.6** | 37.6 | 38.4 | 32.1 | 39.2 | 32.3 | 32.3 |
| Kannada | **35.8** | 33.7 | 30.3 | 25.4 | 34.3 | 28.1 | 24.6 |
| Malayalam | **37.7** | 34.0 | 31.2 | 27.6 | 36.9 | 31.0 | 28.7 |
| Marathi | 34.7 | 35.6 | 33.7 | 29.5 | **35.7** | 31.7 | 25.4 |
| Punjabi | 33.7 | 32.5 | 30.8 | 26.7 | **38.4** | 31.1 | 24.3 |
| Tamil | **39.6** | 33.8 | 35.9 | 27.0 | 36.6 | 30.1 | 26.6 |
| Telugu | **37.4** | 34.5 | 35.0 | 31.0 | **37.4** | 30.4 | 25.0 |

## Belebele (Indic) by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | **91.7** | 89.0 | 80.8 | 84.3 | 67.4 | 28.6 | 53.0 |
| Bengali | **76.7** | 69.2 | 61.9 | 49.9 | 56.0 | 23.4 | 26.3 |
| Gujarati | **71.9** | 62.3 | 57.6 | 38.4 | 57.6 | 27.7 | 22.1 |
| Hindi | **73.4** | 67.9 | 62.9 | 54.7 | 58.9 | 24.1 | 38.8 |
| Kannada | **73.1** | 68.7 | 59.1 | 39.6 | 60.1 | 25.9 | 26.3 |
| Malayalam | **73.8** | 68.0 | 58.8 | 42.7 | 57.0 | 27.7 | 28.9 |
| Marathi | **74.8** | 66.6 | 63.3 | 51.4 | 61.8 | 27.4 | 26.2 |
| Nepali | **71.0** | 61.8 | 56.0 | 39.7 | 37.0 | 26.3 | 27.9 |
| Punjabi | **73.3** | 66.3 | 54.4 | 42.1 | 55.3 | 25.0 | 23.3 |
| Tamil | **72.9** | 63.8 | 61.9 | 43.7 | 58.4 | 27.8 | 27.4 |
| Telugu | **68.4** | 61.7 | 59.4 | 39.8 | 53.7 | 27.9 | 29.0 |
| Urdu | **74.7** | 66.6 | 60.2 | 48.4 | 26.6 | 21.6 | 25.2 |

## ParamBench by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| Dogri | **37.4** | 31.0 | 31.7 | 27.2 | 27.6 | 25.1 | 27.0 |
| Gujarati | **28.6** | 27.2 | 27.4 | 26.3 | 25.6 | 24.4 | 25.3 |
| Maithili | 31.5 | 26.9 | 26.7 | 23.6 | **31.6** | 26.7 | 23.2 |
| Marathi | **38.6** | 32.2 | 31.9 | 29.2 | 31.2 | 25.9 | 25.7 |
| Nepali | **32.4** | 28.7 | 29.8 | 28.9 | 27.8 | 25.0 | 24.5 |

## GSM8K-Indic by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | 83.3 | 85.7 | **90.3** | 72.0 | — | — | 44.6 |
| Bengali | **81.8** | 79.2 | 68.9 | 54.7 | — | — | 2.4 |
| Gujarati | **82.9** | 74.8 | 68.5 | 28.1 | — | — | 0.3 |
| Hindi | **83.2** | 80.6 | 71.3 | 55.1 | — | — | 21.1 |
| Kannada | **81.4** | 76.8 | 61.1 | 29.0 | — | — | 1.4 |
| Malayalam | **80.4** | 75.7 | 62.7 | 24.3 | — | — | 2.4 |
| Marathi | **82.0** | 76.3 | 66.9 | 36.9 | — | — | 2.6 |
| Punjabi | **80.0** | 73.7 | 57.6 | 35.0 | — | — | 0.9 |
| Tamil | **82.2** | 75.9 | 66.6 | 33.3 | — | — | 2.0 |
| Telugu | **82.7** | 75.6 | 64.8 | 50.3 | — | — | 1.4 |

## Script fidelity (GSM8K-Indic) by language

| Language | Vidya-4B v1 | Qwen3.5-4B | Gemma 3 4B-it | Llama 3.2 3B-Instruct | Sarvam-1 | Sarvam-2B v0.5 | Param-1-2.9B-Instruct |
|---|---|---|---|---|---|---|---|
| English | **100.0** | **100.0** | **100.0** | **100.0** | — | — | **100.0** |
| Bengali | 99.3 | 99.3 | 99.1 | **99.7** | — | — | 61.2 |
| Gujarati | 99.7 | 99.5 | 99.4 | **99.9** | — | — | 2.6 |
| Hindi | 99.3 | 98.6 | 98.9 | **99.5** | — | — | 98.8 |
| Kannada | 97.0 | 99.6 | 78.1 | **99.9** | — | — | 38.6 |
| Malayalam | 99.8 | 99.3 | 89.0 | **100.0** | — | — | 73.9 |
| Marathi | 99.8 | 99.3 | 99.7 | **99.9** | — | — | 98.9 |
| Punjabi | 99.5 | 98.9 | 94.4 | **99.9** | — | — | 49.3 |
| Tamil | 99.8 | 99.5 | 99.8 | **99.9** | — | — | 86.6 |
| Telugu | 99.8 | 99.2 | 99.7 | **99.9** | — | — | 69.0 |
