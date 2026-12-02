"""Size the full training run to finish before a UTC deadline.

    python research/training/plan_steps.py --end 00:50 --sps 2.4 \
        --train /scratch/work/clean.jsonl --verdicts /scratch/work/verdicts.jsonl --effective-batch 32

Prints: "<max_steps> <train_examples> <epoch_steps> <budget_steps>".
The deadline rolls over to the next day when it is earlier than now.
"""

import argparse
import datetime as dt
import json
import os


def seconds_until(hhmm: str, now: dt.datetime | None = None) -> int:
    now = now or dt.datetime.now(dt.timezone.utc)
    h, m = map(int, hhmm.split(":"))
    target = now.replace(hour=h, minute=m, second=0, microsecond=0)
    if target <= now:
        target += dt.timedelta(days=1)
    return int((target - now).total_seconds())


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--end", required=True)
    p.add_argument("--sps", type=float, required=True, help="seconds per optimiser step")
    p.add_argument("--train", required=True)
    p.add_argument("--verdicts")
    p.add_argument("--effective-batch", type=int, default=32)
    p.add_argument("--reserve", type=int, default=900, help="seconds kept for saving and evaluation")
    a = p.parse_args()

    rejected = set()
    if a.verdicts and os.path.exists(a.verdicts):
        rejected = set()
        for line in open(a.verdicts, encoding="utf-8"):
            v = json.loads(line)
            if v.get("p_yes") is not None and v["p_yes"] < 0.3:
                rejected.add(v["id"])
    n = sum(1 for l in open(a.train, encoding="utf-8") if json.loads(l)["id"] not in rejected)
    epoch_steps = -(-n // a.effective_batch)
    budget = max(1, int((seconds_until(a.end) - a.reserve) / a.sps))
    print(min(epoch_steps, budget), n, epoch_steps, budget)


if __name__ == "__main__":
    main()
