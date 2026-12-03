#!/usr/bin/env bash
# Round 3: tutoring evaluation (Vidya-4B vs its base) + Gemma 3 4B and Llama 3.2 3B baselines.
# Runs the vLLM tutoring stream and the transformers multiple-choice stream in parallel to keep the GPU busy;
# the generative (vLLM) baseline suites run last, once both streams have finished.
#   docker exec -d vidya-eval bash /workspace/research/evaluation/run_round3.sh
cd /workspace || exit 1
export HF_TOKEN="$(cat /scratch/hf/token)"
LOG=/scratch/round3.log
T=research/evaluation/tools/tutoring_eval.py
OUT=/scratch/tutor
say() { echo "[$(date -u +%H:%M:%S)] $*" >> "$LOG"; }

# Retry a vLLM stage while GPU memory is held by the parallel stream (vLLM checks free memory at start).
retry() {
  for i in $(seq 1 40); do
    "$@" >> /scratch/tutor.log 2>&1 && return 0
    say "retry $i: $*"
    sleep 90
  done
  return 1
}

stream_tutor() {
  say "tutor: generating Vidya-4B answers"
  retry python $T generate --model vedantjadhav701/Vidya-4B-v1 --name vidya-4b --out $OUT --gpu-mem 0.45 || { say "tutor FAILED (vidya)"; return; }
  say "tutor: generating Gemma 4 E4B answers"
  retry python $T generate --model google/gemma-4-E4B-it --name gemma-4-e4b --out $OUT --gpu-mem 0.45 || { say "tutor FAILED (gemma)"; return; }
  say "tutor: judging with Qwen3.5-27B"
  retry python $T judge --a vidya-4b --b gemma-4-e4b --judge Qwen/Qwen3.5-27B --out $OUT --gpu-mem 0.45 || { say "tutor FAILED (judge)"; return; }
  say "tutor: DONE"
}

stream_mcq() {
  sleep 300  # let the first vLLM engine claim its memory before transformers starts allocating
  for m in gemma-3-4b-it llama-3.2-3b-instruct; do
    say "baseline mcq+milu: $m"
    python research/evaluation/tools/run_suite.py --models $m --suites mcq milu --batch auto:4 >> /scratch/baselines.log 2>&1
  done
  say "baselines mcq+milu: DONE"
}

say "round 3 start"
stream_tutor & A=$!
stream_mcq & B=$!
wait $A $B
for m in gemma-3-4b-it llama-3.2-3b-instruct; do
  say "baseline gen: $m"
  python research/evaluation/tools/run_suite.py --models $m --suites gen >> /scratch/baselines.log 2>&1
done
say "ALLDONE"
