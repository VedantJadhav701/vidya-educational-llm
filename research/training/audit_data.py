"""Audit the cleaned training data for problems the generator did not flag.

    python research/training/audit_data.py --data /scratch/work/clean.jsonl --out /scratch/work/audit.jsonl

Per record:
  script      share of the final answer's letters in the language's own script
  foreign     share of letters in a *different non-Latin* script (garbling / script mixing)
  latin       share of Latin letters (English leaking into an Indic answer)
  placeholder question still contains an unfilled template ("concept 16", "question no. 18")
  repetition  answer contains a degenerate loop (the same line or phrase repeated)
  short       final answer under 40 characters
Writes one line per record with these fields plus a summary to stdout.
"""

from __future__ import annotations

import argparse
import collections
import json
import re
import unicodedata

RANGES = {
    "Devanagari": [(0x0900, 0x097F), (0xA8E0, 0xA8FF)],
    "Bengali": [(0x0980, 0x09FF)],
    "Tamil": [(0x0B80, 0x0BFF)],
    "Telugu": [(0x0C00, 0x0C7F)],
    "Arabic": [(0x0600, 0x06FF), (0x0750, 0x077F), (0x08A0, 0x08FF), (0xFB50, 0xFDFF), (0xFE70, 0xFEFF)],
    "Latin": [(0x0041, 0x024F)],
}
LANG_SCRIPT = {
    "Hindi": "Devanagari", "Marathi": "Devanagari", "Maithili": "Devanagari", "Nepali": "Devanagari",
    "Dogri": "Devanagari", "Bengali": "Bengali", "Tamil": "Tamil", "Telugu": "Telugu",
    "Urdu": "Arabic", "Kashmiri": "Arabic", "English": "Latin",
}
MATH = re.compile(r"\$\$.*?\$\$|\$[^$\n]*\$|\\\(.*?\\\)|\\\[.*?\\\]|`[^`]*`", re.S)
PLACEHOLDER = re.compile(
    r"\b(concept|topic|question|item|sub-?topic)\s*(no\.?|number|#)?\s*\d{1,3}\b"
    r"|प्रश्न\s*(संख्या|क्रमांक|नं\.?)\s*\d+|सवाल\s*नंबर\s*\d+|سوال\s*نمبر\s*\d+",
    re.I,
)


def script_of(ch: str) -> str | None:
    cp = ord(ch)
    for name, spans in RANGES.items():
        if any(lo <= cp <= hi for lo, hi in spans):
            return name
    return "Other"


def letter_mix(text: str) -> collections.Counter:
    text = MATH.sub(" ", text)
    text = re.sub(r"\\[a-zA-Z]+", " ", text)
    c = collections.Counter()
    for ch in text:
        if unicodedata.category(ch)[0] in ("L", "M"):
            c[script_of(ch)] += 1
    # Single Latin letters are usually variables (x, m, a); do not count them as English.
    singles = len(re.findall(r"(?<![A-Za-z])[A-Za-z](?![A-Za-z])", text))
    c["Latin"] = max(0, c["Latin"] - singles)
    return c


def repeated(text: str) -> bool:
    lines = [l.strip() for l in text.splitlines() if len(l.strip()) > 20]
    if lines and max(collections.Counter(lines).values()) >= 4:
        return True
    words = text.split()
    for n in (8,):
        grams = collections.Counter(tuple(words[i : i + n]) for i in range(len(words) - n + 1))
        if grams and max(grams.values()) >= 5:
            return True
    return False


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--data", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args()

    agg = collections.defaultdict(collections.Counter)
    examples = collections.defaultdict(list)
    with open(a.data, encoding="utf-8") as fh, open(a.out, "w", encoding="utf-8") as out:
        for line in fh:
            r = json.loads(line)
            lang = r["lang"]
            expected = LANG_SCRIPT.get(lang, "Latin")
            q = next((m["content"] for m in r["messages"] if m["role"] == "user"), "")
            ans = r["messages"][-1]["content"]
            final = ans.split("</think>")[-1]
            mix = letter_mix(final)
            total = sum(mix.values()) or 1
            script = mix[expected] / total
            latin = mix["Latin"] / total if expected != "Latin" else 0.0
            foreign = sum(v for k, v in mix.items() if k not in (expected, "Latin")) / total
            flags = {
                "placeholder": bool(PLACEHOLDER.search(q)),
                "repetition": repeated(final),
                "short": len(final.strip()) < 40,
            }
            row = {"id": r["id"], "lang": lang, "script": round(script, 3), "latin": round(latin, 3),
                   "foreign": round(foreign, 3), **flags}
            out.write(json.dumps(row) + "\n")

            s = agg[lang]
            s["n"] += 1
            s["script<0.9"] += script < 0.9
            s["script<0.7"] += script < 0.7
            s["foreign>0.02"] += foreign > 0.02
            s["latin>0.3"] += latin > 0.3
            for k, v in flags.items():
                s[k] += v
            for k in ("placeholder", "repetition"):
                if flags[k] and len(examples[(lang, k)]) < 2:
                    examples[(lang, k)].append(q[:140].replace("\n", " "))
            if foreign > 0.02 and len(examples[(lang, "foreign")]) < 2:
                examples[(lang, "foreign")].append(final[:160].replace("\n", " "))

    cols = ["n", "script<0.9", "script<0.7", "foreign>0.02", "latin>0.3", "placeholder", "repetition", "short"]
    print(f"{'lang':<10}" + "".join(f"{c:>14}" for c in cols))
    for lang, s in sorted(agg.items()):
        print(f"{lang:<10}" + "".join(f"{s[c]:>14}" for c in cols))
    print("\nexamples:")
    for (lang, kind), ex in sorted(examples.items()):
        for e in ex:
            print(f"  [{lang}/{kind}] {e}")


if __name__ == "__main__":
    main()
