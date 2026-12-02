#!/usr/bin/env bash
# Vidya first: once qwen3-1.7b/mcq has finished, stop the main run and its queue, run
# Vidya's remaining suites, then complete Qwen3-1.7B (Vidya's base). Other models wait.
# Run inside the container:  docker exec -d vidya-eval bash /workspace/research/evaluation/priority.sh
export HF_TOKEN="$(cat /scratch/hf/token)"
cd /workspace || exit 1

until grep -qE '^\[(done|fail)\] qwen3-1.7b / mcq' /scratch/full-run.log; do sleep 10; done

pkill -f 'bash /workspace/research/evaluation/queue.sh' || true
pkill -f 'tools/run_suite.py --models vidya-1.7b qwen3-1.7b qwen3-1.7b-base' || true
sleep 5
pkill -f 'lm_eval --model' || true
sleep 15
rm -rf research/evaluation/results/full/qwen3-1.7b/gen   # partial run, if it had started

R=research/evaluation/tools/run_suite.py
python "$R" --models vidya-1.7b > /scratch/p1-vidya.log 2>&1
python "$R" --models qwen3-1.7b > /scratch/p2-qwen3.log 2>&1
echo DONE > /scratch/priority.done
