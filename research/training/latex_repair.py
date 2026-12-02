"""Repair LaTeX commands whose backslash escape was turned into a control character.

During data generation, strings like "\\text" were written through a layer that interpreted
"\\t" as TAB, "\\r" as carriage return, "\\f" as form feed, "\\b" as backspace, "\\a" as bell
and "\\v" as vertical tab. 16.7% of Vidya's training records contained such damage, and a
model trained on them learns to emit broken formulas ("ightarrow", "ext{").
"""

import re

# Unambiguous: the control character + this continuation can only be a damaged command.
SAFE = {
    "\t": ["extbf", "extit", "extrm", "ext", "imes", "heta", "riangle", "ilde", "frac"],
    "\r": ["ightleftharpoons", "ightarrow", "ightharpoonup", "ight"],
    "\x0c": ["rac", "orall"],
    "\x08": ["egin", "oxed", "eta", "inom", "ar"],
    "\x07": ["lpha", "pprox", "ngle"],
    "\x0b": ["arepsilon", "arphi", "ec"],
}
# Short continuations that are also ordinary words: repaired only inside maths.
MATH_ONLY = {"\t": ["an", "au", "o"], "\r": ["ho"]}
ESC = {"\t": "t", "\r": "r", "\x0c": "f", "\x08": "b", "\x07": "a", "\x0b": "v"}

_SAFE_RE = re.compile(
    "|".join(f"{re.escape(c)}(?:{'|'.join(sorted(ws, key=len, reverse=True))})(?![A-Za-z])" for c, ws in SAFE.items())
)
_MATH_RE = re.compile(r"\$\$.*?\$\$|\$[^$\n]*\$", re.S)
_SHORT_RE = re.compile(
    "|".join(f"{re.escape(c)}(?:{'|'.join(ws)})(?![A-Za-z])" for c, ws in MATH_ONLY.items())
)


def _fix(match: re.Match) -> str:
    s = match.group(0)
    return "\\" + ESC[s[0]] + s[1:]


def repair_latex(text: str) -> str:
    text = _SAFE_RE.sub(_fix, text)
    return _MATH_RE.sub(lambda m: _SHORT_RE.sub(_fix, m.group(0)), text)


if __name__ == "__main__":
    cases = [
        ("$300 \text{ K}$", "$300 \\text{ K}$"),
        ("$3 \times 4$", "$3 \\times 4$"),
        ("$\frac{1}{2}$", "$\\frac{1}{2}$"),
        ("$A \rightarrow B$", "$A \\rightarrow B$"),
        ("$\theta = 30$", "$\\theta = 30$"),
        ("$\tan x$", "$\\tan x$"),
        ("Step 1:\tan apple", "Step 1:\tan apple"),          # TAB before the word "an" outside maths: untouched
        ("$\x08egin{matrix}$", "$\\begin{matrix}$"),
        ("$\x07lpha$", "$\\alpha$"),
        ("$\\times$ already fine", "$\\times$ already fine"),  # correct LaTeX untouched
        ("$x \to 0$", "$x \\to 0$"),
    ]
    for raw, want in cases:
        got = repair_latex(raw)
        assert got == want, (raw, got, want)
    print(f"all {len(cases)} repair cases pass")
