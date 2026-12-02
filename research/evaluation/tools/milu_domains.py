"""MILU accuracy per domain (and per language) for one model, from logged samples.

    python research/evaluation/tools/milu_domains.py vidya-1.7b
"""

import collections
import glob
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parents[1] / "results" / "full"


def main() -> None:
    model = sys.argv[1] if len(sys.argv) > 1 else "vidya-1.7b"
    by_domain = collections.defaultdict(lambda: [0.0, 0])
    by_lang_stem = collections.defaultdict(lambda: [0.0, 0])
    stem = {"Science", "Engineering & Tech", "Environmental Sciences", "Health & Medicine"}
    for path in glob.glob(str(ROOT / model / "milu" / "*" / "samples_milu_vidya_*.jsonl")):
        lang = path.rsplit("samples_milu_vidya_", 1)[1].split("_", 1)[0]
        with open(path, encoding="utf-8") as fh:
            for line in fh:
                s = json.loads(line)
                domain = s["doc"]["domain"]
                by_domain[domain][0] += s["acc"]
                by_domain[domain][1] += 1
                if domain in stem:
                    by_lang_stem[lang][0] += s["acc"]
                    by_lang_stem[lang][1] += 1

    print(f"MILU by domain, {model} (all languages):")
    for d, (c, n) in sorted(by_domain.items(), key=lambda x: -x[1][0] / x[1][1]):
        print(f"  {d:<26} {100 * c / n:5.1f}%  (n={n})")
    print("\nMILU STEM domains by language:")
    for lang, (c, n) in sorted(by_lang_stem.items(), key=lambda x: -x[1][0] / x[1][1]):
        print(f"  {lang:<4} {100 * c / n:5.1f}%  (n={n})")


if __name__ == "__main__":
    main()
