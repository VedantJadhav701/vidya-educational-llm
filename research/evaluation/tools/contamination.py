"""Check benchmark test sets for overlap with Vidya's fine-tuning data.

    python research/evaluation/tools/contamination.py --train /scratch/vidya-train --n 13 8

Method (as in the GPT-3 and Llama 2 reports): a test item is flagged when it shares at
least one word n-gram with the training corpus. Items shorter than n words are flagged
only on an exact full-text match. We report n=13 (standard) and n=8 (stricter, useful for
Indic text, where one word often carries several English words of meaning).

Training data can be a file or a folder of .jsonl / .json / .csv / .parquet / .txt files;
every string field in every record is scanned.
"""

from __future__ import annotations

import argparse
import csv
import hashlib
import json
import pathlib
import unicodedata
from typing import Iterable, Iterator


def tokens(text: str) -> list[str]:
    """Lower-cased words with surrounding punctuation removed. Combining marks are kept,
    so Indic words stay whole (regex \\w can split them at vowel signs)."""
    out = []
    for raw in text.lower().split():
        word = "".join(ch for ch in raw if not unicodedata.category(ch).startswith(("P", "S")))
        if word:
            out.append(word)
    return out


def _h(gram: tuple[str, ...]) -> int:
    return int.from_bytes(hashlib.blake2b(" ".join(gram).encode(), digest_size=8).digest(), "big")


def ngram_hashes(words: list[str], n: int) -> set[int]:
    return {_h(tuple(words[i : i + n])) for i in range(len(words) - n + 1)}


def strings_in(obj) -> Iterator[str]:
    if isinstance(obj, str):
        yield obj
    elif isinstance(obj, dict):
        for v in obj.values():
            yield from strings_in(v)
    elif isinstance(obj, (list, tuple)):
        for v in obj:
            yield from strings_in(v)


def training_texts(path: pathlib.Path) -> Iterator[str]:
    files = [path] if path.is_file() else sorted(p for p in path.rglob("*") if p.is_file())
    for f in files:
        suffix = f.suffix.lower()
        if suffix == ".jsonl":
            with open(f, encoding="utf-8") as fh:
                for line in fh:
                    if line.strip():
                        yield " ".join(strings_in(json.loads(line)))
        elif suffix == ".json":
            yield from (" ".join(strings_in(r)) for r in _as_records(json.load(open(f, encoding="utf-8"))))
        elif suffix == ".csv":
            with open(f, encoding="utf-8", newline="") as fh:
                for row in csv.DictReader(fh):
                    yield " ".join(v for v in row.values() if v)
        elif suffix == ".parquet":
            import pyarrow.parquet as pq

            for batch in pq.ParquetFile(f).iter_batches():
                for row in batch.to_pylist():
                    yield " ".join(strings_in(row))
        elif suffix in {".txt", ".md"}:
            yield f.read_text(encoding="utf-8", errors="ignore")


def _as_records(data):
    if isinstance(data, list):
        return data
    if isinstance(data, dict):
        for v in data.values():
            if isinstance(v, list):
                return v
    return [data]


class Index:
    def __init__(self, ns: list[int]):
        self.ns = ns
        self.grams = {n: set() for n in ns}
        self.exact: set[int] = set()

    def add(self, text: str) -> None:
        words = tokens(text)
        self.exact.add(_h(tuple(words)))
        for n in self.ns:
            self.grams[n] |= ngram_hashes(words, n)

    def hit(self, text: str, n: int) -> bool:
        words = tokens(text)
        if len(words) < n:
            return _h(tuple(words)) in self.exact
        return not self.grams[n].isdisjoint(ngram_hashes(words, n))


# (benchmark, dataset, config, split, text field)
BENCHMARKS = [
    *[("arc_challenge_indic", "sarvamai/arc-challenge-indic", l, "test", "question") for l in
      ["en", "hi", "mr", "bn", "ta", "te", "kn", "ml", "gu", "pa"]],
    *[("mmlu_indic", "sarvamai/mmlu-indic", l, "test", "question") for l in
      ["en", "hi", "mr", "bn", "ta", "te", "kn", "ml", "gu", "pa"]],
    *[("gsm8k_indic", "sarvamai/gsm8k-indic", l, "test", "question") for l in
      ["en", "hi", "mr", "bn", "ta", "te", "kn", "ml", "gu", "pa"]],
]


def benchmark_items(spec) -> Iterable[str]:
    from datasets import load_dataset

    _, path, config, split, field = spec
    for row in load_dataset(path, config, split=split):
        yield str(row[field])


def report(index: Index, specs, load=benchmark_items, max_examples: int = 25) -> list[dict]:
    rows = []
    for spec in specs:
        items = list(load(spec))
        row = {"benchmark": spec[0], "language": spec[2], "items": len(items)}
        for n in index.ns:
            hits = [t for t in items if index.hit(t, n)]
            flagged = len(hits)
            row[f"examples_{n}gram"] = [t[:300] for t in hits[:max_examples]]
            row[f"flagged_{n}gram"] = flagged
            row[f"pct_{n}gram"] = round(100 * flagged / max(1, len(items)), 2)
        rows.append(row)
        print(json.dumps({k: v for k, v in row.items() if not k.startswith("examples")}, ensure_ascii=False), flush=True)
    return rows


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--train", required=True, help="training data file or folder")
    p.add_argument("--n", type=int, nargs="+", default=[13, 8])
    p.add_argument("--only", nargs="*", help="limit to benchmark:lang pairs, e.g. mmlu_indic:kn")
    p.add_argument("--out", default=str(pathlib.Path(__file__).resolve().parents[1] / "results" / "contamination.json"))
    a = p.parse_args()

    index = Index(a.n)
    count = 0
    for text in training_texts(pathlib.Path(a.train)):
        index.add(text)
        count += 1
    print(f"Indexed {count} training records", flush=True)

    specs = [b for b in BENCHMARKS if not a.only or f"{b[0]}:{b[2]}" in a.only]
    rows = report(index, specs)
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps({"training_records": count, "ngram_sizes": a.n, "results": rows}, ensure_ascii=False, indent=2))
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
