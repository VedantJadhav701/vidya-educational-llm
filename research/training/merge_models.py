"""Merge a fine-tuned model with its base by linear weight interpolation (CPU only).

    python research/training/merge_models.py --base google/gemma-4-E4B-it \
        --tuned /scratch/ckpt/vidya-v2/final --out /scratch/ckpt/vidya-v2-merged --alpha 0.5

merged = alpha * tuned + (1 - alpha) * base. Merging with the starting checkpoint recovers
general skills lost in fine-tuning while keeping most task gains (SmolLM3, Gemma, WiSE-FT).
"""

import argparse
import json
import pathlib

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--base", required=True)
    p.add_argument("--tuned", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--alpha", type=float, default=0.5)
    a = p.parse_args()

    tuned = AutoModelForCausalLM.from_pretrained(a.tuned, dtype=torch.bfloat16, device_map="cpu")
    base_sd = AutoModelForCausalLM.from_pretrained(a.base, dtype=torch.bfloat16, device_map="cpu").state_dict()
    merged, skipped = 0, []
    with torch.no_grad():
        for name, param in tuned.state_dict().items():
            ref = base_sd.get(name)
            if ref is None or ref.shape != param.shape or not param.is_floating_point():
                skipped.append(name)
                continue
            param.copy_((a.alpha * param.float() + (1 - a.alpha) * ref.float()).to(param.dtype))
            merged += 1
    out = pathlib.Path(a.out)
    tuned.save_pretrained(out)
    AutoTokenizer.from_pretrained(a.tuned).save_pretrained(out)
    try:
        from transformers import AutoProcessor

        AutoProcessor.from_pretrained(a.tuned).save_pretrained(out)
    except Exception:
        pass
    info = {"base": a.base, "tuned": a.tuned, "alpha": a.alpha, "merged_tensors": merged, "skipped": skipped[:20]}
    (out / "merge_info.json").write_text(json.dumps(info, indent=2))
    print(json.dumps({k: v for k, v in info.items() if k != "skipped"} | {"skipped_count": len(skipped)}))
    if merged == 0:
        raise SystemExit("nothing merged: parameter names did not match")


if __name__ == "__main__":
    main()
