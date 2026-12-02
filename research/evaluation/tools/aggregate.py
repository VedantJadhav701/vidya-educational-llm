"""Collect lm-evaluation-harness outputs into report tables.

    python research/evaluation/tools/aggregate.py [--results research/evaluation/results/full]

Writes summary.md (headline + per-language tables, mean ± standard error) and summary.csv.
"""

from __future__ import annotations

import argparse
import csv
import json
import pathlib
from collections import defaultdict

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]

# Headline metric per benchmark group.
HEADLINE = {
    "arc_challenge_indic": "acc_norm",
    "mmlu_indic": "acc",
    "belebele_vidya": "acc",
    "indicparam_vidya": "acc",
    "gsm8k_indic": "exact_match",
    "milu_vidya": "acc",
}
EXTRA = {"gsm8k_indic": ["script_fidelity"]}


def latest_results(folder: pathlib.Path) -> dict:
    files = sorted(folder.rglob("results_*.json"))
    return json.loads(files[-1].read_text(encoding="utf-8")) if files else {}


def metric(block: dict, name: str) -> tuple[float | None, float | None]:
    for key, value in block.items():
        if key.split(",")[0] == name and isinstance(value, (int, float)):
            err = next((v for k, v in block.items() if k.split(",")[0] == f"{name}_stderr" and isinstance(v, (int, float))), None)
            return float(value), err
    return None, None


def fmt(value, err) -> str:
    if value is None:
        return "—"
    return f"{100 * value:.1f}" + (f" ± {100 * err:.1f}" if err else "")


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--results", default=str(ROOT / "results" / "full"))
    a = p.parse_args()
    results_dir = pathlib.Path(a.results)
    cfg = yaml.safe_load(open(ROOT / "models.yaml", encoding="utf-8"))
    models = [m for m in cfg["models"] if (results_dir / m["name"]).exists()]

    headline: dict[str, dict[str, tuple]] = defaultdict(dict)
    per_lang: dict[str, dict[str, dict[str, tuple]]] = defaultdict(lambda: defaultdict(dict))
    rows = []
    for m in models:
        for suite_dir in (results_dir / m["name"]).iterdir():
            data = latest_results(suite_dir)
            groups, tasks = data.get("groups", {}), data.get("results", {})
            for group, main_metric in HEADLINE.items():
                for name in [main_metric, *EXTRA.get(group, [])]:
                    if group in groups:
                        v = metric(groups[group], name)
                        headline[f"{group}:{name}"][m["name"]] = v
                    for task, block in tasks.items():
                        if task.startswith(group.replace("_vidya", "")) and task != group:
                            v = metric(block, name)
                            if v[0] is not None:
                                lang = task.rsplit("_", 1)[-1] if group != "belebele_vidya" else task.split("_", 1)[1]
                                per_lang[f"{group}:{name}"][lang][m["name"]] = v
                                rows.append([m["name"], group, name, lang, v[0], v[1]])

    names = [m["name"] for m in models]
    md = ["# Vidya evaluation results", "", f"Source: `{results_dir}`. Scores are percentages, mean ± standard error.", ""]
    md += ["## Headline", "", "| Benchmark | " + " | ".join(names) + " |", "|---|" + "---|" * len(names)]
    for key, vals in headline.items():
        md.append(f"| {key} | " + " | ".join(fmt(*vals.get(n, (None, None))) for n in names) + " |")
    for key, langs in per_lang.items():
        md += ["", f"## {key} by language", "", "| Language | " + " | ".join(names) + " |", "|---|" + "---|" * len(names)]
        for lang, vals in sorted(langs.items()):
            md.append(f"| {lang} | " + " | ".join(fmt(*vals.get(n, (None, None))) for n in names) + " |")

    (results_dir / "summary.md").write_text("\n".join(md) + "\n", encoding="utf-8")
    with open(results_dir / "summary.csv", "w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["model", "benchmark", "metric", "language", "value", "stderr"])
        w.writerows(rows)
    print(f"Wrote {results_dir / 'summary.md'} and summary.csv ({len(rows)} rows)")


if __name__ == "__main__":
    main()
