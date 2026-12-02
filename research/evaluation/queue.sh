#!/usr/bin/env bash
# Sequential queue: wait for the main run, then the remaining work, one GPU job at a time.
export HF_TOKEN=$(cat /scratch/hf/token)
cd /workspace
while kill -0 "$1" 2>/dev/null; do sleep 60; done
R=research/evaluation/tools/run_suite.py
python $R --models vidya-1.7b                                                     > /scratch/q1-vidya.log 2>&1
python $R --models gemma-3-1b-it gemma-2-2b-it llama-3.2-1b-instruct llama-3.2-3b-instruct > /scratch/q2-gated.log 2>&1
python $R --models qwen3-1.7b qwen3-1.7b-base sarvam-1 qwen2.5-1.5b-instruct param-1-2.9b-instruct qwen3-8b --suites milu > /scratch/q3-milu.log 2>&1
echo QUEUE-DONE > /scratch/queue.done
