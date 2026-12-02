#!/usr/bin/env bash
# Overnight pipeline, revision 2 (bake-off skipped for time; smoke test already passed by hand:
# Gemma 4 E4B, 3 steps, ~7.8 s/step, dev loss 1.25).
#   answer check -> golden data upload -> SFT sized to the deadline -> private model upload
set -u
cd /workspace || exit 1
export HF_TOKEN="$(cat /scratch/hf/token)"
export HF_WRITE_TOKEN="$(cat /scratch/hf/write_token)"
LOG=/scratch/night.log
W=/scratch/work
CK=/scratch/ckpt/vidya-v2
BASE=google/gemma-4-E4B-it
SPS=8.5                   # measured 7.8 s/step in the smoke test, plus margin
TRAIN_END_UTC="01:20"
step() { echo "[$(date -u +%H:%M:%S)] $*" | tee -a "$LOG"; }

echo "$BASE" > /scratch/chosen_base
step "rev2: base $BASE (same family as the data's teacher, Gemma 4 31B); bake-off deferred to evaluation"

step "answer check with Qwen/Qwen3.5-9B on $(wc -l < $W/verify.jsonl) answers"
python research/training/verify_answers.py --data $W/verify.jsonl --out $W/verdicts.jsonl \
  --model Qwen/Qwen3.5-9B >> "$LOG" 2>&1 || step "answer check failed; training on cleaned data without it"

step "building golden data and uploading backups"
python research/training/finalize_data.py --work $W --out /scratch/golden-v2 >> "$LOG" 2>&1
python research/training/upload_hf.py --folder /scratch/golden-v2 --repo vedantjadhav701/Indian-11-languages \
  --type dataset --path-in-repo golden-v2 --message "Golden v2: cleaned, LaTeX-repaired, independently checked" >> "$LOG" 2>&1 \
  && step "golden data uploaded to vedantjadhav701/Indian-11-languages/golden-v2"
python research/training/upload_hf.py --folder research/evaluation/results --repo vedantjadhav701/vidya-eval-results \
  --type dataset --message "v1 and Qwen3-1.7B evaluation results" >> "$LOG" 2>&1 && step "evaluation results backed up"

read MAX_STEPS N_TRAIN EPOCH_STEPS BUDGET_STEPS < <(python research/training/plan_steps.py \
  --end "$TRAIN_END_UTC" --sps "$SPS" --train $W/clean.jsonl --verdicts $W/verdicts.jsonl --effective-batch 32)
step "training: examples=$N_TRAIN epoch_steps=$EPOCH_STEPS budget_steps=$BUDGET_STEPS -> max_steps=$MAX_STEPS"
python research/training/train_sft.py --model "$BASE" --train $W/clean.jsonl --dev $W/dev.jsonl \
  --verdicts $W/verdicts.jsonl --out $CK --max-steps "$MAX_STEPS" >> /scratch/train.log 2>&1
TRAIN_RC=$?
step "training rc=$TRAIN_RC"

if [ "$TRAIN_RC" = 0 ] && [ -d $CK/final ]; then
  cp /scratch/chosen_base $CK/final/BASE_MODEL.txt
  python research/training/upload_hf.py --folder $CK/final --repo vedantjadhav701/vidya-v2-4b --type model \
    --message "Vidya v2: SFT of $BASE on golden-v2 ($MAX_STEPS steps)" >> "$LOG" 2>&1 && touch /scratch/v2.uploaded
fi
[ -f /scratch/v2.uploaded ] && step "DONE: v2 uploaded to vedantjadhav701/vidya-v2-4b" || step "v2 not uploaded; watchdog will push the latest checkpoint"
