"""Tutoring evaluation: does fine-tuning make Vidya-4B a better NCERT tutor than its base model?

Benchmarks measure knowledge; this measures the behaviour Vidya was trained for, on the held-out dev split
of the golden-v2 data (1,757 NCERT questions in 11 languages, never seen in training).

Stages (each runs in its own process so vLLM releases GPU memory between models):

    python tutoring_eval.py generate --model vedantjadhav701/Vidya-4B-v1 --name vidya-4b --out /scratch/tutor
    python tutoring_eval.py generate --model google/gemma-4-E4B-it        --name gemma-4-e4b --out /scratch/tutor
    python tutoring_eval.py judge    --a vidya-4b --b gemma-4-e4b --judge Qwen/Qwen3.5-27B --out /scratch/tutor

Judging, by a model from a different family than both contestants and the data generator:
  * correctness: each answer vs the checked reference answer, YES/NO, read as P(YES);
  * preference: the two answers side by side WITHOUT the reference (so the reference's style cannot anchor the
    judge), asked twice with the order swapped to cancel position bias.
Automatic measures: script fidelity (answer written in the question's script), length, step structure.
"""

from __future__ import annotations

import argparse
import collections
import json
import math
import pathlib
import re
import statistics
import unicodedata

DATASET = "vedantjadhav701/Indian-11-languages"
DEV_FILE = "golden-v2/dev.jsonl"

SCRIPTS = {
    "Hindi": (0x0900, 0x097F), "Marathi": (0x0900, 0x097F), "Nepali": (0x0900, 0x097F),
    "Maithili": (0x0900, 0x097F), "Dogri": (0x0900, 0x097F), "Bengali": (0x0980, 0x09FF),
    "Tamil": (0x0B80, 0x0BFF), "Telugu": (0x0C00, 0x0C7F), "Urdu": (0x0600, 0x06FF),
    "Kashmiri": (0x0600, 0x06FF), "English": (0x0041, 0x024F),
}
THINK = re.compile(r"<think>.*?</think>", re.S)
MATH = re.compile(r"\$\$.*?\$\$|\$[^$\n]*\$|\\\(.*?\\\)|\\\[.*?\\\]", re.S)
STEP = re.compile(r"^\s*(?:\d+[.)]|[-*•]|step\s*\d+|\*\*\s*\d+)", re.I | re.M)

CORRECT_PROMPT = (
    "You are a strict examiner for Indian school (NCERT, Classes 1-12) answers.\n\n"
    "Question (it may be in an Indian language):\n{question}\n\n"
    "Reference answer, already checked to be correct:\n{reference}\n\n"
    "Candidate answer:\n{answer}\n\n"
    "Is the candidate answer correct: does it reach the same final result as the reference, without factual, "
    "scientific or mathematical errors? Ignore style, length and formatting. Reply with exactly one word: YES or NO."
)
PREFER_PROMPT = (
    "Two tutors answered the same question from an Indian school student.\n\n"
    "Question:\n{question}\n\n"
    "Response 1:\n{first}\n\n"
    "Response 2:\n{second}\n\n"
    "Which response is better for the student? Judge, in order of importance: (1) correctness; "
    "(2) a clear, step-by-step explanation suited to an NCERT school student; (3) written in the same language and "
    "script as the question; (4) focused, without unnecessary content. Reply with exactly one character: 1 or 2."
)
MAX_Q, MAX_A = 1500, 3500


def load_dev(limit: int | None) -> list[dict]:
    from huggingface_hub import hf_hub_download

    path = hf_hub_download(DATASET, DEV_FILE, repo_type="dataset")
    rows = []
    for line in open(path, encoding="utf-8"):
        r = json.loads(line)
        msgs = r["messages"]
        system = next((m["content"] for m in msgs if m["role"] == "system"), None)
        user = next(m["content"] for m in msgs if m["role"] == "user")
        ref = clean(msgs[-1]["content"]) if msgs[-1]["role"] == "assistant" else ""
        rows.append({"id": r["id"], "lang": r["lang"], "subject": r.get("subject"), "system": system,
                     "question": user, "reference": ref})
    return rows[:limit] if limit else rows


def clean(text: str) -> str:
    text = THINK.sub("", text)
    if "</think>" in text:
        text = text.split("</think>", 1)[1]
    return text.strip()


def script_fidelity(text: str, lang: str) -> float:
    lo, hi = SCRIPTS.get(lang, SCRIPTS["English"])
    text = re.sub(r"\\[a-zA-Z]+", " ", MATH.sub(" ", text))
    total = inside = 0
    for ch in text:
        if not unicodedata.category(ch).startswith(("L", "M")):
            continue
        if lang != "English" and "a" <= ch.lower() <= "z":
            continue  # Latin letters in Indic answers are usually variables or units
        total += 1
        inside += lo <= ord(ch) <= hi
    return inside / total if total else 1.0


def chat(tok, msgs: list[dict]) -> str:
    try:
        return tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True, enable_thinking=False)
    except TypeError:
        return tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)


def generate(a) -> None:
    from vllm import LLM, SamplingParams

    rows = load_dev(a.limit)
    llm = LLM(model=a.model, dtype="bfloat16", max_model_len=4096, gpu_memory_utilization=a.gpu_mem, seed=1234)
    tok = llm.get_tokenizer()
    prompts = []
    for r in rows:
        msgs = ([{"role": "system", "content": r["system"]}] if r["system"] else []) + [
            {"role": "user", "content": r["question"]}]
        prompts.append(chat(tok, msgs))
    outs = llm.generate(prompts, SamplingParams(temperature=0.0, max_tokens=2048))
    out = pathlib.Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    with open(out / f"answers_{a.name}.jsonl", "w", encoding="utf-8") as fh:
        for r, o in zip(rows, outs):
            text = clean(o.outputs[0].text)
            fh.write(json.dumps({"id": r["id"], "lang": r["lang"], "answer": text,
                                 "truncated": o.outputs[0].finish_reason == "length"}, ensure_ascii=False) + "\n")
    print(f"wrote {len(rows)} answers for {a.name}")


def judge(a) -> None:
    from vllm import LLM, SamplingParams

    out = pathlib.Path(a.out)
    rows = {r["id"]: r for r in load_dev(a.limit)}
    ans = {}
    for name in (a.a, a.b):
        ans[name] = {x["id"]: x for x in map(json.loads, open(out / f"answers_{name}.jsonl", encoding="utf-8"))}
    ids = [i for i in rows if i in ans[a.a] and i in ans[a.b]]

    llm = LLM(model=a.judge, dtype="bfloat16", max_model_len=8192, gpu_memory_utilization=a.gpu_mem, seed=1234,
              max_num_seqs=256)  # hybrid (Mamba) judges: one cache block per sequence
    tok = llm.get_tokenizer()
    params = SamplingParams(temperature=0.0, max_tokens=1, logprobs=20)

    def first_ids(words):
        return {t for w in words for t in tok.encode(w, add_special_tokens=False)[:1]}

    yes, no = first_ids(["YES", "Yes", " YES", " Yes"]), first_ids(["NO", "No", " NO", " No"])
    one, two = first_ids(["1", " 1"]), first_ids(["2", " 2"])

    def prob(output, pos, neg):
        top = output.outputs[0].logprobs[0] if output.outputs[0].logprobs else {}
        p = sum(math.exp(lp.logprob) for t, lp in top.items() if t in pos)
        n = sum(math.exp(lp.logprob) for t, lp in top.items() if t in neg)
        return p / (p + n) if p + n > 0 else None

    prompts, keys = [], []
    for i in ids:
        q = rows[i]["question"][:MAX_Q]
        for name in (a.a, a.b):
            prompts.append(chat(tok, [{"role": "user", "content": CORRECT_PROMPT.format(
                question=q, reference=rows[i]["reference"][:MAX_A], answer=ans[name][i]["answer"][:MAX_A])}]))
            keys.append(("correct", i, name))
        x, y = ans[a.a][i]["answer"][:MAX_A], ans[a.b][i]["answer"][:MAX_A]
        prompts.append(chat(tok, [{"role": "user", "content": PREFER_PROMPT.format(question=q, first=x, second=y)}]))
        keys.append(("prefer_ab", i, None))
        prompts.append(chat(tok, [{"role": "user", "content": PREFER_PROMPT.format(question=q, first=y, second=x)}]))
        keys.append(("prefer_ba", i, None))

    outs = llm.generate(prompts, params)
    res = collections.defaultdict(dict)
    for (kind, i, name), o in zip(keys, outs):
        if kind == "correct":
            res[i][f"correct_{name}"] = prob(o, yes, no)
        elif kind == "prefer_ab":
            res[i]["p_a_first"] = prob(o, one, two)  # P(judge picks A when A is shown first)
        else:
            p = prob(o, one, two)
            res[i]["p_a_second"] = None if p is None else 1 - p  # P(judge picks A when A is shown second)

    per_lang = collections.defaultdict(lambda: collections.Counter())
    rows_out = []
    for i in ids:
        r, lang = res[i], rows[i]["lang"]
        pa = [p for p in (r.get("p_a_first"), r.get("p_a_second")) if p is not None]
        pref = statistics.mean(pa) if pa else None
        outcome = "tie" if pref is None or 0.4 <= pref <= 0.6 else ("win" if pref > 0.6 else "loss")
        rec = {"id": i, "lang": lang, "pref_a": pref, "outcome": outcome}
        for name in (a.a, a.b):
            text = ans[name][i]["answer"]
            rec[f"correct_{name}"] = r.get(f"correct_{name}")
            rec[f"script_{name}"] = script_fidelity(text, lang)
            rec[f"chars_{name}"] = len(text)
            rec[f"steps_{name}"] = len(STEP.findall(text)) >= 2
            rec[f"truncated_{name}"] = ans[name][i]["truncated"]
        rows_out.append(rec)
        for key in ("All", lang):
            c = per_lang[key]
            c["n"] += 1
            c[outcome] += 1
            for name in (a.a, a.b):
                pc = rec[f"correct_{name}"]
                c[f"correct_{name}"] += 1 if pc is not None and pc >= 0.5 else 0
                c[f"script_{name}"] += rec[f"script_{name}"]
                c[f"steps_{name}"] += rec[f"steps_{name}"]
                c[f"chars_{name}"] += rec[f"chars_{name}"]
                c[f"truncated_{name}"] += rec[f"truncated_{name}"]

    with open(out / "judgments.jsonl", "w", encoding="utf-8") as fh:
        for rec in rows_out:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")

    summary = {"a": a.a, "b": a.b, "judge": a.judge, "by_language": {}}
    for key, c in sorted(per_lang.items(), key=lambda kv: (kv[0] != "All", kv[0])):
        n = c["n"]
        summary["by_language"][key] = {
            "n": n,
            f"win_{a.a}": round(100 * c["win"] / n, 1), "tie": round(100 * c["tie"] / n, 1),
            f"win_{a.b}": round(100 * c["loss"] / n, 1),
            **{f"{m}_{name}": round(100 * c[f"{m}_{name}"] / n, 1)
               for name in (a.a, a.b) for m in ("correct", "script", "steps", "truncated")},
            **{f"chars_{name}": round(c[f"chars_{name}"] / n) for name in (a.a, a.b)},
        }
    (out / "summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(summary["by_language"]["All"], indent=2))


def main() -> None:
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest="stage", required=True)
    g = sub.add_parser("generate")
    g.add_argument("--model", required=True)
    g.add_argument("--name", required=True)
    g.add_argument("--out", required=True)
    g.add_argument("--limit", type=int)
    g.add_argument("--gpu-mem", type=float, default=0.85)
    j = sub.add_parser("judge")
    j.add_argument("--a", required=True)
    j.add_argument("--b", required=True)
    j.add_argument("--judge", default="Qwen/Qwen3.5-27B")
    j.add_argument("--out", required=True)
    j.add_argument("--limit", type=int)
    j.add_argument("--gpu-mem", type=float, default=0.85)
    a = p.parse_args()
    generate(a) if a.stage == "generate" else judge(a)


if __name__ == "__main__":
    main()
