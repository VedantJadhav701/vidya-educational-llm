#!/usr/bin/env bash
# After v2 is uploaded: build a base-merged variant (alpha 0.5) on CPU and upload it privately.
# Skipped if there is not enough time left before the 02:30 UTC (08:00 IST) hard limit.
#   docker exec -d vidya-eval bash /workspace/research/training/after_train.sh
cd /workspace || exit 1
export HF_WRITE_TOKEN="$(cat /scratch/hf/write_token)"
export HF_TOKEN="$(cat /scratch/hf/token)"
LOG=/scratch/night.log
step() { echo "[$(date -u +%H:%M:%S)] $*" >> "$LOG"; }
until [ -f /scratch/v2.uploaded ]; do
  # Give up quietly once past the window; the watchdog handles failures.
  [ "$(date -u +%H%M)" -ge 0215 ] && [ "$(date -u +%H%M)" -lt 0300 ] && exit 0
  sleep 60
done
if [ "$(date -u +%H%M)" -ge 0205 ] && [ "$(date -u +%H%M)" -lt 0300 ]; then
  step "merge skipped: too close to the 02:30 UTC deadline"
  exit 0
fi
step "merging v2 with its base (alpha 0.5)"
python research/training/merge_models.py --base "$(cat /scratch/chosen_base)" \
  --tuned /scratch/ckpt/vidya-v2/final --out /scratch/ckpt/vidya-v2-merged --alpha 0.5 >> "$LOG" 2>&1 \
  && cp /scratch/chosen_base /scratch/ckpt/vidya-v2-merged/BASE_MODEL.txt \
  && python research/training/upload_hf.py --folder /scratch/ckpt/vidya-v2-merged \
       --repo vedantjadhav701/vidya-v2-4b-merged --type model --message "v2 merged 50/50 with base" >> "$LOG" 2>&1 \
  && step "DONE: merged variant uploaded to vedantjadhav701/vidya-v2-4b-merged" \
  || step "merge/upload of merged variant failed (v2 itself is safe)"
