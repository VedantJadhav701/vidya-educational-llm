"""Supervised fine-tuning of Vidya v2 on the cleaned, independently verified data.

    python research/training/train_sft.py --model google/gemma-4-E4B-it \
        --train /scratch/work/clean.jsonl --dev /scratch/work/dev.jsonl \
        --verdicts /scratch/work/verdicts.jsonl --out /scratch/ckpt/vidya-v2 [--max-steps 20]

Choices made to protect what the base model already knows:
  * loss on the answer only (prompt tokens are masked),
  * conservative learning rate and a single epoch,
  * vision / audio towers frozen (text-only training),
  * answers rejected by the independent checker are dropped.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import time

import torch
from datasets import Dataset
from transformers import AutoModelForCausalLM, AutoTokenizer
from trl import SFTConfig, SFTTrainer


def load_rows(path: str, rejected: set[str]) -> list[dict]:
    rows = []
    with open(path, encoding="utf-8") as fh:
        for line in fh:
            r = json.loads(line)
            if r["id"] in rejected:
                continue
            msgs = [{"role": m["role"], "content": m["content"]} for m in r["messages"]]
            if msgs[-1]["role"] != "assistant":
                continue
            rows.append({"prompt": msgs[:-1], "completion": msgs[-1:], "lang": r["lang"]})
    return rows


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--model", required=True)
    p.add_argument("--train", required=True)
    p.add_argument("--dev", required=True)
    p.add_argument("--verdicts", help="verify_answers.py output; 'no' verdicts are dropped")
    p.add_argument("--out", required=True)
    p.add_argument("--lr", type=float, default=1e-5)
    p.add_argument("--epochs", type=float, default=1.0)
    p.add_argument("--max-len", type=int, default=3072)
    p.add_argument("--batch", type=int, default=8)
    p.add_argument("--grad-accum", type=int, default=4)
    p.add_argument("--max-steps", type=int, default=-1, help="for smoke tests")
    p.add_argument("--dev-samples", type=int, default=300)
    a = p.parse_args()

    rejected: set[str] = set()
    if a.verdicts and pathlib.Path(a.verdicts).exists():
        for line in open(a.verdicts, encoding="utf-8"):
            v = json.loads(line)
            # Drop only confident rejections; a 9B checker reading Indic text is not infallible.
            if v.get("p_yes") is not None and v["p_yes"] < 0.3:
                rejected.add(v["id"])
    train_rows = load_rows(a.train, rejected)
    dev_rows = load_rows(a.dev, rejected)[: a.dev_samples]
    print(f"train {len(train_rows)} | dev {len(dev_rows)} | dropped by checker {len(rejected)}", flush=True)

    tok = AutoTokenizer.from_pretrained(a.model)
    model = AutoModelForCausalLM.from_pretrained(a.model, dtype=torch.bfloat16, attn_implementation="sdpa")
    frozen = 0
    for name, param in model.named_parameters():
        # Freeze vision/audio towers (unused for text) and embedding tables. Gemma 4 E4B is
        # "effective 4B": about half its weights are per-layer embedding tables. Freezing them
        # roughly halves optimiser memory and limits forgetting.
        if any(k in name for k in ("vision", "audio", "visual", "embed")):
            param.requires_grad = False
            frozen += param.numel()
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    print(f"trainable params {trainable / 1e9:.2f}B | frozen (vision/audio) {frozen / 1e9:.2f}B", flush=True)

    steps = a.max_steps if a.max_steps > 0 else int(len(train_rows) / (a.batch * a.grad_accum) * a.epochs)
    warmup = max(1, int(0.03 * steps))
    cfg = SFTConfig(
        output_dir=a.out,
        num_train_epochs=a.epochs,
        max_steps=a.max_steps,
        learning_rate=a.lr,
        lr_scheduler_type="cosine",
        warmup_steps=warmup,
        weight_decay=0.0,
        per_device_train_batch_size=a.batch,
        per_device_eval_batch_size=a.batch,
        gradient_accumulation_steps=a.grad_accum,
        gradient_checkpointing=True,
        bf16=True,
        max_length=a.max_len,
        completion_only_loss=True,
        logging_steps=10,
        eval_strategy="steps",
        eval_steps=200,
        save_strategy="steps",
        save_steps=400,
        save_total_limit=2,
        report_to="none",
        seed=1234,
        dataloader_num_workers=4,
    )
    trainer = SFTTrainer(
        model=model,
        args=cfg,
        train_dataset=Dataset.from_list(train_rows),
        eval_dataset=Dataset.from_list(dev_rows),
        processing_class=tok,
    )
    started = time.time()
    trainer.train()
    trainer.save_model(a.out + "/final")
    tok.save_pretrained(a.out + "/final")
    try:
        from transformers import AutoProcessor

        AutoProcessor.from_pretrained(a.model).save_pretrained(a.out + "/final")
    except Exception as e:  # text-only models have no processor
        print("processor not saved:", e)
    metrics = trainer.evaluate()
    summary = {"minutes": round((time.time() - started) / 60, 1), "dev": metrics, "train_examples": len(train_rows)}
    pathlib.Path(a.out + "/final/train_summary.json").write_text(json.dumps(summary, indent=2))
    print(json.dumps(summary), flush=True)


if __name__ == "__main__":
    main()
