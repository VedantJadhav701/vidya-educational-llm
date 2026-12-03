"""Run the Vidya evaluation suite with lm-evaluation-harness.

    python research/evaluation/tools/run_suite.py                     # everything
    python research/evaluation/tools/run_suite.py --models vidya-1.7b --suites mcq
    python research/evaluation/tools/run_suite.py --limit 5           # smoke test

Resumable: a (model, suite) pair with a finished results file is skipped unless --force.
Every run records the exact package versions and GPU in results/<model>/<suite>/env.json.
"""

from __future__ import annotations

import argparse
import json
import pathlib
import platform
import subprocess
import sys
import time

import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]
TASKS = ROOT / "tasks"
SEED = 1234


def environment() -> dict:
    def version(pkg: str) -> str | None:
        try:
            from importlib.metadata import version as v

            return v(pkg)
        except Exception:
            return None

    gpu = None
    try:
        gpu = subprocess.run(["rocm-smi", "--showproductname"], capture_output=True, text=True, timeout=20).stdout
    except Exception:
        pass
    return {
        "python": sys.version,
        "platform": platform.platform(),
        "lm_eval": version("lm_eval"),
        "vllm": version("vllm"),
        "torch": version("torch"),
        "transformers": version("transformers"),
        "gpu": gpu,
        "seed": SEED,
        "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
    }


def build_command(model: dict, suite: dict, out: pathlib.Path, limit: int | None, batch: str) -> list[str]:
    # Multiple-choice suites use the transformers backend: vLLM scores log-likelihoods via
    # full-vocabulary prompt logprobs (~40 req/s here) and truncates at max_model_len,
    # while HF reuses one forward pass per context for single-token A/B/C/D answers.
    backend = suite.get("backend") or model.get("backend", "vllm")
    args = [f"pretrained={model['hf']}", "dtype=bfloat16"]
    if backend == "vllm":
        args += ["gpu_memory_utilization=0.85", "max_model_len=4096", f"seed={SEED}"]
    if model.get("trust_remote_code"):
        args.append("trust_remote_code=True")
    if model.get("model_args") and suite.get("chat_template"):
        args.append(model["model_args"])
    # Gemma needs a BOS token when scoring raw text; lm-eval only adds it automatically for
    # model_type "gemma", not "gemma4" (without it Gemma 4 scores at chance on MMLU).
    if model.get("add_bos_token") and not suite.get("chat_template"):
        args.append("add_bos_token=True")

    cmd = [
        sys.executable, "-m", "lm_eval",
        "--model", backend,
        "--model_args", ",".join(args),
        "--tasks", ",".join(suite["tasks"]),
        "--include_path", str(TASKS),
        "--batch_size", batch,
        "--seed", str(SEED),
        "--output_path", str(out),
        "--log_samples",
    ]
    if suite.get("chat_template") and model.get("chat"):
        cmd.append("--apply_chat_template")
    if limit:
        cmd += ["--limit", str(limit)]
    return cmd


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--config", default=str(ROOT / "models.yaml"))
    p.add_argument("--models", nargs="*", help="model names from models.yaml (default: all)")
    p.add_argument("--suites", nargs="*", help="suite names (default: all)")
    p.add_argument("--results", default=str(ROOT / "results"))
    p.add_argument("--limit", type=int, help="examples per task, for smoke tests")
    p.add_argument("--batch", default="auto")
    p.add_argument("--force", action="store_true")
    a = p.parse_args()

    cfg = yaml.safe_load(open(a.config, encoding="utf-8"))
    models = [m for m in cfg["models"] if not a.models or m["name"] in a.models]
    suites = {k: v for k, v in cfg["suites"].items() if not a.suites or k in a.suites}
    results = pathlib.Path(a.results) / ("smoke" if a.limit else "full")

    failures = []
    for model in models:
        for name, suite in suites.items():
            if suite.get("chat_only") and not model.get("chat"):
                continue
            out = results / model["name"] / name
            if not a.force and any(out.rglob("results_*.json")):
                print(f"[skip] {model['name']} / {name} (done)")
                continue
            out.mkdir(parents=True, exist_ok=True)
            (out / "env.json").write_text(json.dumps(environment(), indent=2))
            cmd = build_command(model, suite, out, a.limit, a.batch)
            (out / "command.txt").write_text(" ".join(cmd))
            print(f"[run ] {model['name']} / {name}\n       {' '.join(cmd)}", flush=True)
            started = time.time()
            with open(out / "log.txt", "w", encoding="utf-8") as log:
                code = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT).returncode
            mins = (time.time() - started) / 60
            status = "ok" if code == 0 else f"FAILED ({code})"
            print(f"[{'done' if code == 0 else 'fail'}] {model['name']} / {name}: {status} in {mins:.1f} min", flush=True)
            if code:
                failures.append(f"{model['name']}/{name}")

    if failures:
        print("\nFailed runs (see log.txt in each folder):\n  " + "\n  ".join(failures))
        sys.exit(1)


if __name__ == "__main__":
    main()
