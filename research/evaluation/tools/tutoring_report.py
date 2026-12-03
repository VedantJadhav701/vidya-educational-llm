"""Summarise the tutoring evaluation (tutoring_eval.py) for the results page and the paper.

    python research/evaluation/tools/tutoring_report.py

Reads results/tutoring/judgments.jsonl and writes TUTORING.md, tutoring.json and
research/paper/tables/tutoring_{overall,lang}.tex.
"""

import collections
import json
import math
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
SRC = ROOT / "results" / "tutoring" / "judgments.jsonl"
PAPER = ROOT.parent / "paper" / "tables"
A, B = "vidya-4b", "gemma-4-e4b"


def ok(p):
    return p is not None and p >= 0.5


def main() -> None:
    J = [json.loads(l) for l in open(SRC, encoding="utf-8")]
    n = len(J)

    def stats(rows):
        m = len(rows)
        c = collections.Counter(r["outcome"] for r in rows)
        return {
            "n": m,
            "correct_a": 100 * sum(ok(r[f"correct_{A}"]) for r in rows) / m,
            "correct_b": 100 * sum(ok(r[f"correct_{B}"]) for r in rows) / m,
            "win_a": 100 * c["win"] / m, "tie": 100 * c["tie"] / m, "win_b": 100 * c["loss"] / m,
            "steps_a": 100 * sum(r[f"steps_{A}"] for r in rows) / m,
            "steps_b": 100 * sum(r[f"steps_{B}"] for r in rows) / m,
            "script_a": 100 * sum(r[f"script_{A}"] for r in rows) / m,
            "script_b": 100 * sum(r[f"script_{B}"] for r in rows) / m,
            "chars_a": sum(r[f"chars_{A}"] for r in rows) / m,
            "chars_b": sum(r[f"chars_{B}"] for r in rows) / m,
        }

    overall = stats(J)
    by_lang = {lg: stats([r for r in J if r["lang"] == lg]) for lg in sorted({r["lang"] for r in J})}

    only_a = sum(ok(r[f"correct_{A}"]) and not ok(r[f"correct_{B}"]) for r in J)
    only_b = sum(ok(r[f"correct_{B}"]) and not ok(r[f"correct_{A}"]) for r in J)
    chi2 = (abs(only_a - only_b) - 1) ** 2 / (only_a + only_b)
    p_value = math.erfc(math.sqrt(chi2 / 2))

    def band(lo, hi):
        rows = [r for r in J if lo <= r[f"chars_{A}"] / max(1, r[f"chars_{B}"]) < hi]
        return stats(rows) if rows else None

    length = {"shorter": band(0, 0.8), "similar": band(0.8, 1.25), "longer": band(1.25, 99)}
    result = {"n": n, "overall": overall, "by_language": by_lang, "mcnemar": {
        "only_vidya_correct": only_a, "only_base_correct": only_b, "chi2": round(chi2, 2), "p": round(p_value, 4)},
        "preference_by_length": length}
    (ROOT / "tutoring.json").write_text(json.dumps(result, indent=1) + "\n", encoding="utf-8")

    f = lambda x: f"{x:.1f}"  # noqa: E731
    md = ["# Tutoring evaluation: Vidya-4B v1 vs its base model", "",
          f"{n:,} held-out NCERT questions (golden-v2 dev split, 11 languages, never used in training). "
          "Both models answer with the training system prompt, greedy decoding. Judge: Qwen3.5-27B "
          "(different family from both models and from the data generator).", "",
          "* **Correct**: judge compares each answer with the checked reference answer (P(YES) >= 0.5).",
          "* **Preferred**: judge compares the two answers side by side, without the reference, asked twice with "
          "the order swapped; a win needs an average preference above 0.6.", "",
          "| | Vidya-4B v1 | Gemma 4 E4B-it (base) |", "|---|---|---|",
          f"| Correct answers | **{f(overall['correct_a'])}%** | {f(overall['correct_b'])}% |",
          f"| Step-by-step structure | **{f(overall['steps_a'])}%** | {f(overall['steps_b'])}% |",
          f"| Written in the question's script | {f(overall['script_a'])}% | {f(overall['script_b'])}% |",
          f"| Average length (characters) | {overall['chars_a']:.0f} | {overall['chars_b']:.0f} |",
          f"| Preferred by the judge | {f(overall['win_a'])}% | {f(overall['win_b'])}% (ties {f(overall['tie'])}%) |",
          "", f"Correctness difference: Vidya-4B alone correct on {only_a} questions, the base alone on {only_b} "
          f"(McNemar chi2 = {chi2:.1f}, p = {p_value:.4f}).", "",
          "Preference depends strongly on answer length (LLM judges favour longer answers):", "",
          "| Vidya-4B answer vs base | Questions | Vidya-4B preferred | Tie | Base preferred |", "|---|---|---|---|---|"]
    for key, label in (("shorter", "much shorter (< 0.8x)"), ("similar", "similar (0.8-1.25x)"), ("longer", "much longer (> 1.25x)")):
        s = length[key]
        md.append(f"| {label} | {s['n']} | {f(s['win_a'])}% | {f(s['tie'])}% | {f(s['win_b'])}% |")
    md += ["", "## By language", "", "| Language | n | Correct Vidya-4B | Correct base | Vidya-4B preferred | Tie | Base preferred |",
           "|---|---|---|---|---|---|---|"]
    for lg, s in by_lang.items():
        md.append(f"| {lg} | {s['n']} | {f(s['correct_a'])} | {f(s['correct_b'])} | {f(s['win_a'])} | {f(s['tie'])} | {f(s['win_b'])} |")
    (ROOT / "TUTORING.md").write_text("\n".join(md) + "\n", encoding="utf-8")

    PAPER.mkdir(parents=True, exist_ok=True)
    eol = r" \\"
    t = [r"\begin{tabular}{lrr}", r"\toprule", r"Measure & \textbf{Vidya-4B} & \textit{Gemma-4-E4B (base)}" + eol, r"\midrule",
         rf"Correct answers (\%) & \textbf{{{f(overall['correct_a'])}}} & {f(overall['correct_b'])}" + eol,
         rf"Step-by-step structure (\%) & \textbf{{{f(overall['steps_a'])}}} & {f(overall['steps_b'])}" + eol,
         rf"Answer in question's script (\%) & {f(overall['script_a'])} & {f(overall['script_b'])}" + eol,
         rf"Mean length (characters) & {overall['chars_a']:.0f} & {overall['chars_b']:.0f}" + eol,
         rf"Preferred by judge (\%) & {f(overall['win_a'])} & {f(overall['win_b'])}" + eol,
         rf"Tie (\%) & \multicolumn{{2}}{{c}}{{{f(overall['tie'])}}}" + eol, r"\bottomrule", r"\end{tabular}"]
    (PAPER / "tutoring_overall.tex").write_text("\n".join(t) + "\n", encoding="utf-8")
    t = [r"\begin{tabular}{lrrrrr}", r"\toprule",
         r"& & \multicolumn{2}{c}{Correct (\%)} & \multicolumn{2}{c}{Preferred (\%)}" + eol,
         r"\cmidrule(lr){3-4}\cmidrule(lr){5-6}",
         r"Language & $n$ & Vidya & Base & Vidya & Base" + eol, r"\midrule"]
    for lg, s in by_lang.items():
        ca, cb, wa, wb = s["correct_a"], s["correct_b"], s["win_a"], s["win_b"]
        bold = lambda x, y: rf"\textbf{{{f(x)}}}" if x > y else f(x)  # noqa: E731
        t.append(f"{lg} & {s['n']} & {bold(ca, cb)} & {bold(cb, ca)} & {bold(wa, wb)} & {bold(wb, wa)}" + eol)
    t += [r"\bottomrule", r"\end{tabular}"]
    (PAPER / "tutoring_lang.tex").write_text("\n".join(t) + "\n", encoding="utf-8")
    print(json.dumps({"overall": {k: round(v, 1) for k, v in overall.items()}, "mcnemar": result["mcnemar"]}, indent=1))


if __name__ == "__main__":
    main()
