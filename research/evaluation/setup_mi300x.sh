#!/usr/bin/env bash
# One-time setup of the evaluation environment on an AMD MI300X host.
#
#   HF_TOKEN=hf_xxx SCRATCH=/path/to/5tb/scratch bash research/evaluation/setup_mi300x.sh
#
# Starts a long-lived container from AMD's ROCm vLLM image with the repo mounted at
# /workspace and the scratch disk at /scratch (model and dataset cache).
set -euo pipefail

IMAGE="${IMAGE:-rocm/vllm:latest}"
NAME="${NAME:-vidya-eval}"
SCRATCH="${SCRATCH:?Set SCRATCH to the scratch-disk mount point}"
REPO="$(cd "$(dirname "$0")/../.." && pwd)"

mkdir -p "$SCRATCH/hf"
docker pull "$IMAGE"
docker inspect --format '{{index .RepoDigests 0}}' "$IMAGE" | tee "$REPO/research/evaluation/IMAGE_DIGEST"

docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --name "$NAME" \
  --device=/dev/kfd --device=/dev/dri --group-add video \
  --ipc=host --shm-size 64g --security-opt seccomp=unconfined \
  -v "$REPO":/workspace -v "$SCRATCH":/scratch \
  -e HF_HOME=/scratch/hf -e HF_TOKEN="${HF_TOKEN:-}" \
  -e VLLM_V1_USE_PREFILL_DECODE_ATTENTION=1 \
  -w /workspace "$IMAGE" sleep infinity

docker exec "$NAME" pip install -q "lm_eval[vllm]" pyyaml pytest
docker exec "$NAME" python -m pytest research/evaluation/tests -q
docker exec "$NAME" python - <<'PY'
import torch, vllm, lm_eval
print("GPU:", torch.cuda.get_device_name(0), "| vLLM", vllm.__version__, "| lm-eval", lm_eval.__version__)
PY
echo "Ready. Smoke test:  docker exec $NAME python research/evaluation/tools/run_suite.py --limit 5"
