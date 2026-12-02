"""Scoring helpers for the Vidya Indic evaluation tasks (lm-evaluation-harness `!function` hooks).

Generative maths answers from Indic-language models are scored with two metrics:

* exact_match      the final number matches the reference, after normalising Indian-script
                   digits (e.g. "१८", "১৮", "௧௮" -> 18), thousands separators and units.
* script_fidelity  share of the answer's letters written in the question's own script.
                   1.0 = fully in-language, 0.0 = answered in another script (e.g. English).
                   This measures the "answers in your language" claim directly.
"""

from __future__ import annotations

import re
import unicodedata

# Zero digit code point of each Indic script; the next nine code points are 1-9.
_INDIC_ZEROS = [0x0966, 0x09E6, 0x0A66, 0x0AE6, 0x0B66, 0x0BE6, 0x0C66, 0x0CE6, 0x0D66]
_DIGIT_MAP = {zero + i: str(i) for zero in _INDIC_ZEROS for i in range(10)}

# Unicode block of the expected script per dataset language code.
SCRIPT_RANGES: dict[str, tuple[int, int]] = {
    "hi": (0x0900, 0x097F),
    "mr": (0x0900, 0x097F),
    "mai": (0x0900, 0x097F),
    "bn": (0x0980, 0x09FF),
    "pa": (0x0A00, 0x0A7F),
    "gu": (0x0A80, 0x0AFF),
    "or": (0x0B00, 0x0B7F),
    "ta": (0x0B80, 0x0BFF),
    "te": (0x0C00, 0x0C7F),
    "kn": (0x0C80, 0x0CFF),
    "ml": (0x0D00, 0x0D7F),
}

_THINK = re.compile(r"<think>.*?</think>", re.S)
_MATH = re.compile(r"\$\$.*?\$\$|\$[^$\n]*\$|\\\(.*?\\\)|\\\[.*?\\\]", re.S)
_NUMBER = re.compile(r"-?\d+(?:\.\d+)?")


def normalize_digits(text: str) -> str:
    """Convert Indian-script digits to ASCII."""
    return text.translate(_DIGIT_MAP)


def strip_reasoning(text: str) -> str:
    """Remove <think> blocks that hybrid-reasoning models (e.g. Qwen3) may emit."""
    text = _THINK.sub("", text)
    if "</think>" in text:
        text = text.split("</think>")[-1]
    return text


def _to_number(raw: str) -> float | None:
    try:
        return float(raw)
    except ValueError:
        return None


def extract_final_number(text: str) -> float | None:
    """Final numeric answer in a generated solution.

    Preference order: a GSM8K-style '#### N' marker, then a boxed answer, then the
    last number in the text. Separators (1,000 / 1,00,000) are removed first.
    """
    text = normalize_digits(strip_reasoning(text))
    text = re.sub(r"(?<=\d)[,\u066C](?=\d)", "", text)  # 1,00,000 -> 100000

    marker = re.search(r"####\s*(-?\d+(?:\.\d+)?)", text)
    if marker:
        return _to_number(marker.group(1))
    boxed = re.findall(r"\\boxed\{\s*(-?\d+(?:\.\d+)?)", text)
    if boxed:
        return _to_number(boxed[-1])
    numbers = _NUMBER.findall(text)
    return _to_number(numbers[-1]) if numbers else None


def reference_answer(doc: dict) -> float | None:
    """Reference number from a GSM8K-style answer ('... #### 18')."""
    tail = str(doc["answer"]).split("####")[-1]
    tail = normalize_digits(tail).replace(",", "").strip()
    match = _NUMBER.search(tail)
    return _to_number(match.group(0)) if match else None


def script_fidelity(text: str, lang: str) -> float:
    """Fraction of letters in `text` that belong to the expected script for `lang`.

    Maths, digits, punctuation and LaTeX are ignored so formulas do not count
    against an answer. Returns 1.0 for an answer with no letters at all.
    """
    text = _MATH.sub(" ", strip_reasoning(text))
    text = re.sub(r"\\[a-zA-Z]+", " ", text)  # stray LaTeX commands
    lo, hi = SCRIPT_RANGES.get(lang, (0x0041, 0x024F))  # 'en' -> Latin
    in_script = total = 0
    for ch in text:
        if not unicodedata.category(ch).startswith(("L", "M")):
            continue
        # Single Latin letters are usually variables (x, m, a); skip them in Indic answers.
        total += 1
        if lo <= ord(ch) <= hi:
            in_script += 1
    if lang != "en":
        latin_vars = len(re.findall(r"(?<![A-Za-z])[A-Za-z](?![A-Za-z])", text))
        total -= latin_vars
    return 1.0 if total <= 0 else max(0.0, min(1.0, in_script / total))


def _make_process_results(lang: str):
    def process_results(doc: dict, results: list[str]) -> dict:
        completion = results[0]
        predicted = extract_final_number(completion)
        reference = reference_answer(doc)
        correct = predicted is not None and reference is not None and abs(predicted - reference) < 1e-6
        return {"exact_match": float(correct), "script_fidelity": script_fidelity(completion, lang)}

    process_results.__name__ = f"process_results_{lang}"
    return process_results


# One hook per language, referenced from the generated task YAMLs.
for _lang in ["en", *SCRIPT_RANGES]:
    globals()[f"process_results_{_lang}"] = _make_process_results(_lang)


def milu_target(doc: dict) -> int:
    """MILU stores the answer as 'option1'..'option4'; return its 0-based index."""
    return int(str(doc["target"]).strip()[-1]) - 1


def arc_target(doc: dict) -> int:
    """Index of the correct ARC choice (answerKey may be a letter or a digit)."""
    labels = list(doc["choices"]["label"])
    return labels.index(doc["answerKey"])
