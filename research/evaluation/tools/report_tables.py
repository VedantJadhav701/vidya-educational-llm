"""Build the release tables for Vidya-4B v1 from lm-eval outputs.

    python research/evaluation/tools/report_tables.py

Reads results/full/<model>/<suite>/**/results_*.json and writes:
  research/evaluation/RESULTS.md        headline + per-language tables (best score in bold)
  research/evaluation/results.csv       every (model, benchmark, language) score with standard error
  research/evaluation/results.json      compact headline numbers (used by the website)
  research/paper/tables/*.tex           LaTeX tables for the paper
"""

from __future__ import annotations

import csv
import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results" / "full"
PAPER = ROOT.parent / "paper" / "tables"

# Release roster, in table order. Internal run name -> display name, size, notes.
MODELS = [
    ("vidya-v2-4b", "Vidya-4B v1", "8B (4B effective)", "ours; built on Gemma 4 E4B-it"),
    ("gemma-4-e4b-it", "Gemma 4 E4B-it", "8B (4B effective)", "base of Vidya-4B"),
    ("qwen3.5-4b", "Qwen3.5-4B", "4B", ""),
    ("sarvam-1", "Sarvam-1", "2B", "base model"),
    ("sarvam-2b-v0.5", "Sarvam-2B v0.5", "2B", "base model"),
    ("param-1-2.9b-instruct", "Param-1-2.9B-Instruct", "2.9B", "English and Hindi only"),
]

# (group, metric, display name, items, per-language key parser)
BENCHMARKS = [
    ("milu_vidya", "acc", "MILU", 75083),
    ("mmlu_indic", "acc", "MMLU-Indic", 140420),
    ("arc_challenge_indic", "acc_norm", "ARC-Challenge-Indic", 11497),
    ("belebele_vidya", "acc", "Belebele (Indic)", 10800),
    ("indicparam_vidya", "acc", "ParamBench", 5640),
    ("gsm8k_indic", "exact_match", "GSM8K-Indic", 13190),
    ("gsm8k_indic", "script_fidelity", "Script fidelity (GSM8K-Indic)", 13190),
]

LANG = {
    "en": "English", "hi": "Hindi", "bn": "Bengali", "gu": "Gujarati", "kn": "Kannada", "ml": "Malayalam",
    "mr": "Marathi", "pa": "Punjabi", "ta": "Tamil", "te": "Telugu",
    "eng_Latn": "English", "hin_Deva": "Hindi", "ben_Beng": "Bengali", "guj_Gujr": "Gujarati",
    "kan_Knda": "Kannada", "mal_Mlym": "Malayalam", "mar_Deva": "Marathi", "npi_Deva": "Nepali",
    "pan_Guru": "Punjabi", "tam_Taml": "Tamil", "tel_Telu": "Telugu", "urd_Arab": "Urdu",
    "dogri": "Dogri", "gujarati": "Gujarati", "maithili": "Maithili", "marathi": "Marathi", "nepali": "Nepali",
}


def load(model: str) -> list[dict]:
    out = []
    for suite in ("mcq", "gen", "milu"):
        files = sorted((RESULTS / model / suite).rglob("results_*.json"))
        if files:
            out.append(json.loads(files[-1].read_text(encoding="utf-8")))
    return out


def metric(block: dict, name: str):
    for k, v in block.items():
        if k.split(",")[0] == name and isinstance(v, (int, float)):
            err = next((e for kk, e in block.items() if kk.split(",")[0] == f"{name}_stderr" and isinstance(e, (int, float))), None)
            return 100 * v, (100 * err if err else None)
    return None


def collect():
    head, lang = {}, {}
    for run, *_ in MODELS:
        for data in load(run):
            groups, tasks = data.get("groups", {}), data.get("results", {})
            for group, name, label, _ in BENCHMARKS:
                if group in groups and (v := metric(groups[group], name)):
                    head[(label, run)] = v
                prefix = group.replace("_vidya", "")
                for task, block in tasks.items():
                    if task.startswith(prefix) and task != group and (v := metric(block, name)):
                        code = task.split("_", 1)[1] if group == "belebele_vidya" else task.rsplit("_", 1)[-1]
                        lang.setdefault(label, {}).setdefault(LANG.get(code, code), {})[run] = v
    return head, lang


def cell(v, best, latex=False):
    if v is None:
        return "—" if not latex else "--"
    s = f"{v[0]:.1f}"
    if best is not None and abs(v[0] - best) < 0.05:
        return f"\\textbf{{{s}}}" if latex else f"**{s}**"
    return s


# The base model is compared in the paper (to show what fine-tuning changed) but not in the
# public results table, which compares Vidya-4B with other models.
PAPER_ONLY = {"gemma-4-e4b-it"}


def main() -> None:
    head, lang = collect()
    public = [m for m in MODELS if m[0] not in PAPER_ONLY]
    runs = [m[0] for m in public]
    names = [m[1] for m in public]

    # Markdown
    md = ["# Vidya-4B v1: benchmark results", "",
          "Zero-shot, lm-evaluation-harness 0.4.13, bf16, one AMD MI300X. Scores are accuracy (%) unless noted; "
          "the best score in each row is in bold. Standard errors are in `results.csv` "
          "(about ±0.1–0.6 for averages, ±0.4–1.7 per language).", "",
          "## Average across languages", "",
          "| Benchmark | Items | " + " | ".join(names) + " |", "|---|---|" + "---|" * len(names)]
    for _, _, label, items in BENCHMARKS:
        vals = [head.get((label, r)) for r in runs]
        best = max((v[0] for v in vals if v), default=None)
        md.append(f"| {label} | {items:,} | " + " | ".join(cell(v, best) for v in vals) + " |")
    md += ["", "Model sizes: " + "; ".join(f"{n} {s}" + (f" ({note})" if note else "") for _, n, s, note in public) + ".",
           "Sarvam-1 and Sarvam-2B v0.5 are base (pre-trained) models, so they are scored on the multiple-choice "
           "benchmarks only; GSM8K-Indic needs a chat model."]
    for _, _, label, _ in BENCHMARKS:
        md += ["", f"## {label} by language", "", "| Language | " + " | ".join(names) + " |", "|---|" + "---|" * len(names)]
        for lg, vals in sorted(lang.get(label, {}).items(), key=lambda kv: (kv[0] != "English", kv[0])):
            row = [vals.get(r) for r in runs]
            best = max((v[0] for v in row if v), default=None)
            md.append(f"| {lg} | " + " | ".join(cell(v, best) for v in row) + " |")
    (ROOT / "RESULTS.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    # CSV
    with open(ROOT / "results.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["model", "benchmark", "language", "score", "stderr"])
        for _, _, label, _ in BENCHMARKS:
            for r, n in zip(runs, names):
                if (v := head.get((label, r))):
                    w.writerow([n, label, "average", f"{v[0]:.2f}", f"{v[1]:.2f}" if v[1] else ""])
            for lg, vals in sorted(lang.get(label, {}).items()):
                for r, n in zip(runs, names):
                    if (v := vals.get(r)):
                        w.writerow([n, label, lg, f"{v[0]:.2f}", f"{v[1]:.2f}" if v[1] else ""])

    # JSON for the website
    site = {"models": [{"id": r, "name": n, "size": s, "note": note} for r, n, s, note in public],
            "benchmarks": [{"name": label, "items": items,
                            "scores": {r: round(head[(label, r)][0], 1) for r in runs if (label, r) in head}}
                           for _, _, label, items in BENCHMARKS]}
    (ROOT / "results.json").write_text(json.dumps(site, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # LaTeX (paper keeps the base model)
    runs = [m[0] for m in MODELS]
    PAPER.mkdir(parents=True, exist_ok=True)
    short = ["Vidya-4B", "Gemma-4-E4B", "Qwen3.5-4B", "Sarvam-1", "Sarvam-2B", "Param-1"]
    cols = "l" + "r" * len(runs)
    t = [f"\\begin{{tabular}}{{l r {'r' * len(runs)}}}", "\\toprule",
         "Benchmark & Items & " + " & ".join(short) + " \\\\", "\\midrule"]
    for _, _, label, items in BENCHMARKS:
        vals = [head.get((label, r)) for r in runs]
        best = max((v[0] for v in vals if v), default=None)
        t.append(f"{label} & {items:,} & " + " & ".join(cell(v, best, True) for v in vals) + " \\\\")
    t += ["\\bottomrule", "\\end{tabular}"]
    (PAPER / "headline.tex").write_text("\n".join(t) + "\n", encoding="utf-8")
    for _, _, label, _ in BENCHMARKS:
        slug = label.split(" ")[0].lower().replace("-", "_") + ("_script" if "Script" in label else "")
        t = [f"\\begin{{tabular}}{{{cols}}}", "\\toprule", "Language & " + " & ".join(short) + " \\\\", "\\midrule"]
        for lg, vals in sorted(lang.get(label, {}).items(), key=lambda kv: (kv[0] != "English", kv[0])):
            row = [vals.get(r) for r in runs]
            best = max((v[0] for v in row if v), default=None)
            t.append(f"{lg} & " + " & ".join(cell(v, best, True) for v in row) + " \\\\")
        t += ["\\bottomrule", "\\end{tabular}"]
        (PAPER / f"lang_{slug}.tex").write_text("\n".join(t) + "\n", encoding="utf-8")
    print("wrote RESULTS.md, results.csv, results.json and", len(list(PAPER.glob("*.tex"))), "LaTeX tables")


if __name__ == "__main__":
    main()
