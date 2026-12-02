"""Pick the v2 base model from the sampled bake-off results.

    python research/training/choose_base.py gemma-4-e4b-it qwen3.5-4b

Score = mean of headline metrics on the Indic suites; a candidate whose script fidelity on
GSM8K-Indic is below 0.90 is rejected (it would answer in the wrong language).
Same-family bonus: the training data was written by Gemma 4 31B, and students from the
teacher's family learn its outputs most easily (Gemma 3, Qwen3 reports) and allow logit
distillation later. Gemma candidates get +0.01 (one point), so only a clear win beats them.
Prints the winning Hugging Face repo id on the last line.
"""

import glob
import json
import pathlib
import sys

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1] / "evaluation"
FAMILY_BONUS = 0.01
HEADLINE = {
    "arc_challenge_indic": "acc_norm",
    "mmlu_indic": "acc",
    "belebele_vidya": "acc",
    "indicparam_vidya": "acc",
    "milu_vidya": "acc",
    "gsm8k_indic": "exact_match",
}


def metric(block: dict, name: str):
    for k, v in block.items():
        if k.split(",")[0] == name and isinstance(v, (int, float)):
            return float(v)
    return None


def main() -> None:
    cfg = yaml.safe_load(open(ROOT / "models.yaml", encoding="utf-8"))
    repo = {m["name"]: m["hf"] for m in cfg["models"]}
    best = None
    for name in sys.argv[1:]:
        groups: dict = {}
        for f in glob.glob(str(ROOT / "results" / "smoke" / name / "*" / "*" / "results_*.json")):
            groups.update(json.load(open(f, encoding="utf-8")).get("groups", {}))
        scores = {g: metric(groups[g], m) for g, m in HEADLINE.items() if g in groups}
        fidelity = metric(groups.get("gsm8k_indic", {}), "script_fidelity")
        valid = [v for v in scores.values() if v is not None]
        mean = sum(valid) / len(valid) if valid else 0.0
        if name.startswith("gemma-4"):
            mean += FAMILY_BONUS
        ok = fidelity is None or fidelity >= 0.90
        print(f"{name:<24} mean={mean:.4f} fidelity={fidelity} ok={ok} {json.dumps(scores)}")
        if ok and len(valid) >= 4 and (best is None or mean > best[1]):
            best = (name, mean)
    if best is None:
        raise SystemExit("no valid candidate")
    print(repo[best[0]])


if __name__ == "__main__":
    main()
