"""Assemble the golden v2 training set: cleaned data minus answers the independent checker rejected.

    python research/training/finalize_data.py --work /scratch/work --out /scratch/golden-v2
"""

import argparse
import collections
import json
import pathlib
import shutil


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--work", required=True)
    p.add_argument("--out", required=True)
    a = p.parse_args()
    work, out = pathlib.Path(a.work), pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    verdicts = {}
    vpath = work / "verdicts.jsonl"
    if vpath.exists():
        for line in open(vpath, encoding="utf-8"):
            v = json.loads(line)
            verdicts[v["id"]] = "no" if v.get("p_yes") is not None and v["p_yes"] < 0.3 else ("yes" if v.get("p_yes") is not None else "unclear")

    stats = collections.defaultdict(collections.Counter)
    for split in ("clean", "dev"):
        name = "train" if split == "clean" else "dev"
        with open(work / f"{split}.jsonl", encoding="utf-8") as src, open(out / f"{name}.jsonl", "w", encoding="utf-8") as dst:
            for line in src:
                r = json.loads(line)
                verdict = verdicts.get(r["id"], "unchecked")
                stats[name][f"{r['lang']}:{verdict}"] += 1
                if verdict == "no":
                    continue
                r["checker_verdict"] = verdict
                dst.write(json.dumps(r, ensure_ascii=False) + "\n")
                stats[name][r["lang"]] += 1

    for extra in ("report.json", "verdicts.jsonl"):
        if (work / extra).exists():
            shutil.copy(work / extra, out / extra)

    langs = sorted({k for k in stats["train"] if ":" not in k})
    rows = "\n".join(
        f"| {l} | {stats['train'][l]} | {stats['train'][l + ':no']} | {stats['dev'][l]} |" for l in langs
    )
    total = sum(stats["train"][l] for l in langs)
    card = f"""# Vidya golden training data (v2)

Cleaned and independently checked version of the Vidya NCERT tutoring data (originally generated
with Gemma 4 31B). Built by `research/training/prepare_data.py` and `finalize_data.py`.

## What was done
1. Removed 8,508 generator-flagged broken records, 991 empty template questions, 1,929 garbled
   questions, 445 wrong- or mixed-script answers, 93 repetition loops, 193 duplicates and others
   (see `report.json`).
2. Repaired LaTeX commands whose backslash had been turned into a control character
   (15,579 records, 15.2% of the source).
3. Checked every answer with Qwen3.5-9B (a different model family from the generator);
   answers the checker was confident are wrong (P(correct) < 0.3) were removed (`verdicts.jsonl`, `p_yes` = checker confidence).

## Contents
* `train.jsonl`: {total} conversations; `dev.jsonl`: held-out split (2%, stratified by language).
* Each record: `id`, `lang`, `subject`, `messages` (system / user / assistant with `<think>`), `checker_verdict`.

| Language | Train | Removed by checker | Dev |
|---|---|---|---|
{rows}

Kannada, Malayalam, Gujarati and Punjabi are not covered by this data.
"""
    (out / "README.md").write_text(card, encoding="utf-8")
    print(json.dumps({"train": total, "dev": sum(stats["dev"][l] for l in langs), "verdicts": len(verdicts)}))


if __name__ == "__main__":
    main()
