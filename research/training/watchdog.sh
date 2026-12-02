#!/usr/bin/env bash
# Safety net: at 01:15 UTC (06:45 IST), if v2 is not on Hugging Face yet, upload the latest
# saved checkpoint so nothing is lost when the droplet is destroyed at 02:00 UTC.
export HF_WRITE_TOKEN="$(cat /scratch/hf/write_token)"
cd /workspace || exit 1
until [ "$(date -u +%H%M)" -ge 0115 ] && [ "$(date -u +%H%M)" -lt 0300 ]; do
  [ -f /scratch/v2.uploaded ] && exit 0
  sleep 60
done
[ -f /scratch/v2.uploaded ] && exit 0
LATEST=$(ls -d /scratch/ckpt/vidya-v2/checkpoint-* 2>/dev/null | sort -t- -k2 -n | tail -1)
if [ -n "$LATEST" ]; then
  cp /scratch/chosen_base "$LATEST/BASE_MODEL.txt" 2>/dev/null
  python research/training/upload_hf.py --folder "$LATEST" --repo vedantjadhav701/vidya-v2-4b-partial \
    --type model --message "Partial checkpoint ($(basename "$LATEST")) uploaded by watchdog" >> /scratch/night.log 2>&1 \
    && echo "[$(date -u +%H:%M:%S)] watchdog uploaded $LATEST" >> /scratch/night.log
fi
