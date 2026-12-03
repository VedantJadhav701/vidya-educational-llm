"""Capture genuine Vidya-4B answers for the product demo video.

Runs the real model with the same system-prompt logic (the Space's language.py) and the same sampling
settings as the live app, and saves the exact outputs. The recording browser replays these answers
instead of waiting 30-50 s per question on ZeroGPU. Nothing is written or edited by hand.

    python demo_capture.py --space-src /scratch/space_src --out /scratch/demo_answers.json
"""

import argparse
import importlib.util
import json

QUESTIONS = {
    "hindi": "एक आयत की लंबाई 12 सेमी और चौड़ाई 5 सेमी है। उसका क्षेत्रफल और परिमाप ज्ञात कीजिए।",
    "tamil": "ஒரு முக்கோணத்தின் அடிப்பக்கம் 10 செ.மீ, உயரம் 6 செ.மீ. அதன் பரப்பளவு என்ன?",
    "graph": "Show the graph of y = x^2",
}
# Same prompt as frontend-nextjs/app/api/translate/route.ts
TRANSLATE = (
    "Translate the following {language} text into clear, simple English. "
    "This is a translation task, not a new lesson: do not add, remove or explain anything. "
    "Keep the same headings, lists and tables, and copy everything between $ signs exactly as it is. "
    "Reply with the English translation only.\n\n{text}"
)


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--space-src", required=True, help="folder holding the Space's language.py")
    p.add_argument("--out", required=True)
    p.add_argument("--model", default="vedantjadhav701/Vidya-4B-v1")
    a = p.parse_args()

    spec = importlib.util.spec_from_file_location("space_language", f"{a.space_src}/language.py")
    lang = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(lang)

    from vllm import LLM, SamplingParams

    llm = LLM(model=a.model, dtype="bfloat16", max_model_len=6144, gpu_memory_utilization=0.4, seed=1234)
    tok = llm.get_tokenizer()
    # Same settings as the Space (src/config.py): temperature 0.3, top-p 0.9, repetition penalty 1.05, 1536 tokens.
    params = SamplingParams(temperature=0.3, top_p=0.9, repetition_penalty=1.05, max_tokens=1536, seed=1234)

    def ask(message: str) -> str:
        msgs = [{"role": "system", "content": lang.system_prompt(message)}, {"role": "user", "content": message}]
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
        text = llm.generate([prompt], params)[0].outputs[0].text.strip()
        if "</think>" in text:
            text = text.split("</think>", 1)[-1].strip()
        return text

    out = {"model": a.model, "answers": {}}
    for key, q in QUESTIONS.items():
        out["answers"][key] = {"question": q, "system_prompt": lang.system_prompt(q), "answer": ask(q)}
        print(key, len(out["answers"][key]["answer"]), "chars", flush=True)
    hindi = out["answers"]["hindi"]["answer"]
    out["translation_hindi"] = ask(TRANSLATE.format(language="Hindi", text=hindi))
    json.dump(out, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("saved", a.out)


if __name__ == "__main__":
    main()
