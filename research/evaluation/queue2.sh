#!/usr/bin/env bash
# After Vidya + Qwen3-1.7B (priority.sh) finish, evaluate Sarvam-1 and Llama-3.2-3B.
# Run inside the container:  docker exec -d vidya-eval bash /workspace/research/evaluation/queue2.sh
export HF_TOKEN="$(cat /scratch/hf/token)"
cd /workspace || exit 1
until [ -f /scratch/priority.done ]; do sleep 60; done
python research/evaluation/tools/run_suite.py --models sarvam-1 llama-3.2-3b-instruct > /scratch/q4-baselines.log 2>&1
echo DONE > /scratch/queue2.done
