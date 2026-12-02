#!/usr/bin/env bash
# Overnight pipeline: bake-off -> smoke train -> answer check -> full train -> private upload.
# Must have v2 on Hugging Face before the droplet is destroyed (07:30 IST = 02:00 UTC).
#   docker exec -d vidya-eval bash /workspace/research/training/night.sh
set -u
cd /workspace || exit 1
export HF_TOKEN="$(cat /scratch/hf/token)"
export HF_WRITE_TOKEN="$(cat /scratch/hf/write_token)"
LOG=/scratch/night.log
W=/scratch/work
CK=/scratch/ckpt/vidya-v2
TRAIN_END_UTC="00:50"     # training must finish by this time
FINAL_REPO=vedantjadhav701/vidya-v2-4b
step() { echo "[$(date -u +%H:%M:%S)] $*" | tee -a "$LOG"; }

step "waiting for the v1/Qwen3-1.7B evaluation to finish"
until [ -f /scratch/priority.done ]; do sleep 30; done

# 1. Bake-off on a fixed sample (first 200 items per task and language).
step "bake-off: gemma-4-e4b-it vs qwen3.5-4b (limit 200)"
python research/evaluation/tools/run_suite.py --models gemma-4-e4b-it qwen3.5-4b --limit 200 >> "$LOG" 2>&1
BASE=$(python research/training/choose_base.py gemma-4-e4b-it qwen3.5-4b 2>>"$LOG" | tee -a "$LOG" | tail -1)
case "$BASE" in */*) ;; *) BASE=google/gemma-4-E4B-it; step "bake-off inconclusive; defaulting to $BASE";; esac
echo "$BASE" > /scratch/chosen_base
step "chosen base: $BASE"

# 2. Smoke training: catch errors and measure seconds per optimiser step.
step "smoke training (12 steps)"
rm -rf /scratch/ckpt/smoke
python research/training/train_sft.py --model "$BASE" --train $W/clean.jsonl --dev $W/dev.jsonl \
  --out /scratch/ckpt/smoke --max-steps 12 --dev-samples 32 >> /scratch/smoke-train.log 2>&1
SMOKE_RC=$?
SPS=$(python - <<'PY'
import json, glob
f = glob.glob("/scratch/ckpt/smoke/final/train_summary.json")
if f:
    s = json.load(open(f[0])); print(round(max(1.0, s["minutes"] * 60 / 12), 2))
PY
)
step "smoke rc=$SMOKE_RC seconds/step=${SPS:-unknown}"
if [ "$SMOKE_RC" != 0 ] || [ -z "$SPS" ]; then
  step "SMOKE TRAINING FAILED - see /scratch/smoke-train.log; stopping before full run"
  exit 1
fi

# 3. Independent answer check + early backup of data and v1 results.
step "answer check with Qwen/Qwen3.5-9B"
python research/training/verify_answers.py --data $W/verify.jsonl --out $W/verdicts.jsonl \
  --model Qwen/Qwen3.5-9B >> "$LOG" 2>&1 || step "answer check failed; training on cleaned data without it"
step "backup: cleaned data + verdicts + v1 results -> private HF datasets"
python research/training/upload_hf.py --folder $W --repo vedantjadhav701/vidya-v2-training-data --type dataset >> "$LOG" 2>&1
python research/training/upload_hf.py --folder research/evaluation/results --repo vedantjadhav701/vidya-eval-results --type dataset >> "$LOG" 2>&1

# 4. Full training sized to finish by TRAIN_END_UTC.
read MAX_STEPS N_TRAIN EPOCH_STEPS BUDGET_STEPS < <(python research/training/plan_steps.py \
  --end "$TRAIN_END_UTC" --sps "$SPS" --train $W/clean.jsonl --verdicts $W/verdicts.jsonl --effective-batch 32)
step "train examples=$N_TRAIN epoch_steps=$EPOCH_STEPS budget_steps=$BUDGET_STEPS -> max_steps=$MAX_STEPS"
python research/training/train_sft.py --model "$BASE" --train $W/clean.jsonl --dev $W/dev.jsonl \
  --verdicts $W/verdicts.jsonl --out $CK --max-steps "$MAX_STEPS" >> /scratch/train.log 2>&1
TRAIN_RC=$?
step "training rc=$TRAIN_RC"

# 5. Upload v2 (private).
if [ "$TRAIN_RC" = 0 ] && [ -d $CK/final ]; then
  cp /scratch/chosen_base $CK/final/BASE_MODEL.txt
  python research/training/upload_hf.py --folder $CK/final --repo $FINAL_REPO --type model \
    --message "Vidya v2 SFT on $(cat /scratch/chosen_base)" >> "$LOG" 2>&1 && touch /scratch/v2.uploaded
fi
[ -f /scratch/v2.uploaded ] && step "DONE: v2 uploaded to $FINAL_REPO" || step "v2 not uploaded; watchdog will push latest checkpoint"
