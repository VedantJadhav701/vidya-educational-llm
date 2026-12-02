#!/usr/bin/env bash
# Evaluation status at a glance. Installed on the GPU host as /usr/local/bin/vidya-status.
#   ssh root@<host> vidya-status
RES=/root/vidya/research/evaluation/results/full
SCR=/mnt/scratch

echo "Vidya evaluation status  ($(date -u '+%Y-%m-%d %H:%M UTC'))"
echo "=================================================================="

# A failed step is only shown if it has not since been re-run successfully.
LINES=$(cat "$SCR"/full-run.log "$SCR"/p1-vidya.log "$SCR"/p2-qwen3.log "$SCR"/q4-baselines.log 2>/dev/null | grep -E '^\[(done|fail)\]')
echo
echo "Finished steps:"
echo "$LINES" | grep '^\[done\]' | sed 's/^/  /'
echo "$LINES" | grep '^\[fail\]' | while read -r line; do
  step=${line#\[fail\] }
  step=${step%%:*}
  echo "$LINES" | grep -qF "[done] $step:" || echo "  $line"
done

ACTIVE=$(ls -t "$RES"/*/*/log.txt 2>/dev/null | head -1)
echo
if docker exec vidya-eval pgrep -f "lm_eval --model" >/dev/null 2>&1 && [ -n "$ACTIVE" ]; then
  MODEL=$(basename "$(dirname "$(dirname "$ACTIVE")")")
  SUITE=$(basename "$(dirname "$ACTIVE")")
  BAR=$(tr '\r' '\n' < "$ACTIVE" | grep -E '^Running (loglikelihood|generate_until) requests: +[0-9]+%' | tail -1)
  echo "Running now:  $MODEL / $SUITE"
  if [ -n "$BAR" ]; then
    PCT=$(echo "$BAR" | grep -oE '[0-9]+%' | head -1)
    COUNT=$(echo "$BAR" | grep -oE '[0-9]+/[0-9]+' | head -1)
    LEFT=$(echo "$BAR" | grep -oE '<[0-9:?]+' | head -1 | tr -d '<')
    echo "  scoring: $PCT ($COUNT), about $LEFT left for this step"
  else
    echo "  preparing (loading model and data)"
  fi
else
  echo "Running now:  nothing"
fi

[ -f "$SCR/priority.done" ] && echo && echo "Vidya + Qwen3-1.7B: COMPLETE. Results in $RES"

echo
echo "GPU: $(rocm-smi --showuse 2>/dev/null | grep -oE 'GPU use \(%\): [0-9]+' | head -1)"

echo
echo "Overnight training pipeline (latest):"
tail -6 /mnt/scratch/night.log 2>/dev/null | sed "s/^/  /"
