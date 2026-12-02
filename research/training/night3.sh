#!/usr/bin/env bash
# Rev3: training measured at ~4.9 s/step (not the 8.5 budgeted), so restart sized to use
# ~94% of the golden data instead of 67%, still finishing before the deadline.
set -u
cd /workspace || exit 1
export HF_TOKEN="$(cat /scratch/hf/token)"
export HF_WRITE_TOKEN="$(cat /scratch/hf/write_token)"
LOG=/scratch/night.log
W=/scratch/work
CK=/scratch/ckpt/vidya-v2
BASE="$(cat /scratch/chosen_base)"
step() { echo "[$(date -u +%H:%M:%S)] $*" | tee -a "$LOG"; }

read MAX_STEPS N_TRAIN EPOCH_STEPS BUDGET_STEPS < <(python research/training/plan_steps.py \
  --end "01:05" --sps 5.2 --train $W/clean.jsonl --verdicts $W/verdicts.jsonl --effective-batch 32)
step "rev3 training: examples=$N_TRAIN epoch_steps=$EPOCH_STEPS budget_steps=$BUDGET_STEPS -> max_steps=$MAX_STEPS"
python research/training/train_sft.py --model "$BASE" --train $W/clean.jsonl --dev $W/dev.jsonl \
  --verdicts $W/verdicts.jsonl --out $CK --max-steps "$MAX_STEPS" > /scratch/train.log 2>&1
TRAIN_RC=$?
step "training rc=$TRAIN_RC"
if [ "$TRAIN_RC" = 0 ] && [ -d $CK/final ]; then
  cp /scratch/chosen_base $CK/final/BASE_MODEL.txt
  python research/training/upload_hf.py --folder $CK/final --repo vedantjadhav701/vidya-v2-4b --type model \
    --message "Vidya v2: SFT of $BASE on golden-v2 ($MAX_STEPS steps)" >> "$LOG" 2>&1 && touch /scratch/v2.uploaded
fi
[ -f /scratch/v2.uploaded ] && step "DONE: v2 uploaded to vedantjadhav701/vidya-v2-4b" || step "v2 not uploaded; watchdog will push the latest checkpoint"
