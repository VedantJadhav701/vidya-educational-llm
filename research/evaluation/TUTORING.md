# Tutoring evaluation: Vidya-4B v1 vs its base model

1,757 held-out NCERT questions (golden-v2 dev split, 11 languages, never used in training). Both models answer with the training system prompt, greedy decoding. Judge: Qwen3.5-27B (different family from both models and from the data generator).

* **Correct**: judge compares each answer with the checked reference answer (P(YES) >= 0.5).
* **Preferred**: judge compares the two answers side by side, without the reference, asked twice with the order swapped; a win needs an average preference above 0.6.

| | Vidya-4B v1 | Gemma 4 E4B-it (base) |
|---|---|---|
| Correct answers | **73.7%** | 70.6% |
| Step-by-step structure | **99.8%** | 87.4% |
| Written in the question's script | 100.0% | 99.8% |
| Average length (characters) | 1341 | 1805 |
| Preferred by the judge | 33.1% | 41.0% (ties 25.8%) |

Correctness difference: Vidya-4B alone correct on 232 questions, the base alone on 177 (McNemar chi2 = 7.1, p = 0.0076).

Preference depends strongly on answer length (LLM judges favour longer answers):

| Vidya-4B answer vs base | Questions | Vidya-4B preferred | Tie | Base preferred |
|---|---|---|---|---|
| much shorter (< 0.8x) | 946 | 21.5% | 23.7% | 54.9% |
| similar (0.8-1.25x) | 425 | 27.5% | 37.4% | 35.1% |
| much longer (> 1.25x) | 374 | 67.1% | 18.7% | 14.2% |

## By language

| Language | n | Correct Vidya-4B | Correct base | Vidya-4B preferred | Tie | Base preferred |
|---|---|---|---|---|---|---|
| Bengali | 114 | 66.7 | 62.3 | 35.1 | 36.0 | 28.9 |
| Dogri | 157 | 71.3 | 68.8 | 58.0 | 24.8 | 17.2 |
| English | 173 | 75.7 | 59.0 | 26.0 | 16.2 | 57.8 |
| Hindi | 235 | 77.9 | 73.2 | 11.5 | 35.3 | 53.2 |
| Kashmiri | 73 | 60.3 | 53.4 | 56.2 | 11.0 | 32.9 |
| Maithili | 171 | 74.9 | 71.9 | 34.5 | 25.1 | 40.4 |
| Marathi | 157 | 79.0 | 79.6 | 21.7 | 26.1 | 52.2 |
| Nepali | 195 | 75.4 | 78.5 | 18.5 | 26.2 | 55.4 |
| Tamil | 158 | 68.4 | 71.5 | 44.9 | 28.5 | 26.6 |
| Telugu | 142 | 78.2 | 78.9 | 40.8 | 19.7 | 39.4 |
| Urdu | 182 | 72.0 | 67.0 | 44.0 | 25.8 | 30.2 |
