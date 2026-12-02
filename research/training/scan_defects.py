"""Scan training data for two generator defects.

1. LaTeX escapes destroyed during generation: "\\text" -> TAB + "ext", "\\rightarrow" -> CR +
   "ightarrow", "\\frac" -> FORM FEED + "rac", ... The model then learns broken formulas.
2. Genuinely empty template questions that ask ABOUT "concept N" / "important question N"
   instead of containing a question (harmless "(question no. 32)" labels are not counted).

    python research/training/scan_defects.py /scratch/work/all_clean.jsonl
"""

import collections
import json
import re
import sys

BROKEN = {
    "\t": ["ext", "imes", "heta", "au", "riangle", "an", "o"],
    "\r": ["ightarrow", "ho", "ightleftharpoons", "ight"],
    "\x0c": ["rac", "orall"],
    "\x08": ["eta", "ar", "egin", "oxed"],
    "\x07": ["lpha", "pprox"],
    "\x0b": ["ec", "arepsilon", "arphi"],
}
BROKEN_RE = re.compile("|".join(re.escape(c) + "(?:" + "|".join(w) + ")" for c, w in BROKEN.items()))
EMPTY_TEMPLATE = [
    re.compile(r"\b(concept|topic)\s*\d+\s*(in|of)\b", re.I),
    re.compile(r"(اہم|important)\s*(سوال|question)\s*(نمبر|number)\s*\d+", re.I),
    re.compile(r"(प्रश्न|सवाल)\s*(संख्या|नंबर|क्रमांक)\s*\d+\s*(क्या|की|का|के|कि)"),
]


def main() -> None:
    path = sys.argv[1]
    total = collections.Counter()
    broken = collections.Counter()
    kinds = collections.Counter()
    empty = collections.Counter()
    examples = []
    for line in open(path, encoding="utf-8"):
        r = json.loads(line)
        lang = r["lang"]
        total[lang] += 1
        text = "\n".join(m["content"] for m in r["messages"] if m["role"] != "system")
        hits = BROKEN_RE.findall(text)
        if hits:
            broken[lang] += 1
            kinds.update(repr(h) for h in hits)
        q = next(m["content"] for m in r["messages"] if m["role"] == "user")
        if any(p.search(q) for p in EMPTY_TEMPLATE):
            empty[lang] += 1
            if len(examples) < 5:
                examples.append((lang, q[:150].replace("\n", " ")))
    n = sum(total.values())
    print(f"records: {n}")
    print(f"broken LaTeX escapes: {sum(broken.values())} records ({100 * sum(broken.values()) / n:.1f}%)")
    print("  by language:", dict(broken.most_common()))
    print("  most common:", kinds.most_common(10))
    print(f"genuinely empty template questions: {sum(empty.values())}", dict(empty.most_common()))
    for e in examples:
        print("  ", e)


if __name__ == "__main__":
    main()
