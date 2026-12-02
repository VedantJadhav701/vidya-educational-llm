"""Independently check the Gemma-generated answers with a model from a different family.

    python research/training/verify_answers.py --data /scratch/work/verify.jsonl \
        --out /scratch/work/verdicts.jsonl --model Qwen/Qwen3.5-9B [--limit 200]

A model re-checking its own outputs tends to repeat its own mistakes, so the checker is
deliberately not a Gemma model. It returns a single YES/NO verdict per answer; we read the
probability of YES so borderline cases can be thresholded later.
"""

from __future__ import annotations

import argparse
import json
import math
import time

PROMPT = (
    "You are a strict examiner for Indian school (NCERT, Classes 1-12) answers.\n"
    "Question (it may be in an Indian language):\n{question}\n\n"
    "Student-facing answer:\n{answer}\n\n"
    "Is this answer correct: is the final answer right and is the explanation free of factual, "
    "scientific or mathematical errors? Ignore style and length. Reply with exactly one word: YES or NO."
)
MAX_ANSWER_CHARS = 1800
MAX_QUESTION_CHARS = 1200


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--data", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--model", default="Qwen/Qwen3.5-9B")
    p.add_argument("--limit", type=int)
    p.add_argument("--gpu-mem", type=float, default=0.85)
    a = p.parse_args()

    from vllm import LLM, SamplingParams

    rows = [json.loads(l) for l in open(a.data, encoding="utf-8")]
    if a.limit:
        rows = rows[: a.limit]

    llm = LLM(model=a.model, dtype="bfloat16", max_model_len=4096, gpu_memory_utilization=a.gpu_mem, seed=1234)
    tok = llm.get_tokenizer()
    prompts = []
    for r in rows:
        msgs = [{"role": "user", "content": PROMPT.format(question=r["question"][:MAX_QUESTION_CHARS], answer=r["answer"][:MAX_ANSWER_CHARS])}]
        try:
            text = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
        except TypeError:
            text = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
        prompts.append(text)

    params = SamplingParams(temperature=0.0, max_tokens=1, logprobs=20)
    yes_ids = {i for w in ["YES", "Yes", " YES", " Yes", "yes"] for i in tok.encode(w, add_special_tokens=False)[:1]}
    no_ids = {i for w in ["NO", "No", " NO", " No", "no"] for i in tok.encode(w, add_special_tokens=False)[:1]}

    started = time.time()
    outputs = llm.generate(prompts, params)
    counts = {"yes": 0, "no": 0, "unclear": 0}
    with open(a.out, "w", encoding="utf-8") as fh:
        for r, o in zip(rows, outputs):
            top = o.outputs[0].logprobs[0] if o.outputs[0].logprobs else {}
            p_yes = sum(math.exp(lp.logprob) for tid, lp in top.items() if tid in yes_ids)
            p_no = sum(math.exp(lp.logprob) for tid, lp in top.items() if tid in no_ids)
            score = p_yes / (p_yes + p_no) if (p_yes + p_no) > 0 else None
            verdict = "unclear" if score is None else ("yes" if score >= 0.5 else "no")
            counts[verdict] += 1
            fh.write(json.dumps({"id": r["id"], "lang": r["lang"], "p_yes": score, "verdict": verdict}) + "\n")
    mins = (time.time() - started) / 60
    print(json.dumps({"checked": len(rows), **counts, "minutes": round(mins, 1)}))


if __name__ == "__main__":
    main()
