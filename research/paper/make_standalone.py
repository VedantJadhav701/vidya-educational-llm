"""Build ieee_standalone.tex: one file with tables and references inlined (no .bib or table files needed).

    python research/paper/make_standalone.py
"""

import pathlib
import re

HERE = pathlib.Path(__file__).resolve().parent
BS = chr(92)


def parse_bib(text: str) -> dict[str, dict[str, str]]:
    entries = {}
    for m in re.finditer(r"@(\w+)\{([^,]+),(.*?)\n\}", text, re.S):
        kind, key, body = m.group(1).lower(), m.group(2).strip(), m.group(3)
        fields = {f.lower(): v.strip() for f, v in re.findall(r"(\w+)\s*=\s*\{((?:[^{}]|\{[^{}]*\})*)\}", body)}
        fields["_type"] = kind
        entries[key] = fields
    return entries


def authors(raw: str) -> str:
    names = [a.strip() for a in raw.split(" and ")]
    out = []
    for n in names:
        if n == "others":
            out.append("et al.")
            continue
        if n.startswith("{"):
            out.append(n.strip("{}"))
            continue
        if "," in n:
            last, first = [p.strip() for p in n.split(",", 1)]
            initials = " ".join(p[0] + "." for p in re.split(r"[\s-]+", first) if p)
            out.append(f"{initials} {last}")
        else:
            out.append(n)
    if out and out[-1] == "et al.":
        return ", ".join(out[:-1]) + " et al."
    if len(out) > 6:
        return ", ".join(out[:6]) + " et al."
    return ", ".join(out[:-1]) + (", and " if len(out) > 2 else " and ") + out[-1] if len(out) > 1 else out[0]


def fmt(e: dict[str, str]) -> str:
    a = authors(e.get("author", ""))
    title = e.get("title", "").replace("{", "").replace("}", "")
    year = e.get("year", "")
    if e["_type"] == "inproceedings":
        return f"{a}, ``{title},'' in \\textit{{{e.get('booktitle', '')}}}, {year}."
    if e["_type"] == "article":
        return f"{a}, ``{title},'' \\textit{{{e.get('journal', '')}}}, {year}."
    url = re.sub(r"\\url\{(.*)\}", r"\1", e.get("howpublished", ""))
    return f"{a}, ``{title},'' {year}. [Online]. Available: \\url{{{url}}}"


def main() -> None:
    tex = (HERE / "ieee.tex").read_text(encoding="utf-8")
    tex = re.sub(re.escape(BS) + r"input\{([^}]*)\}",
                 lambda m: (HERE / m.group(1)).read_text(encoding="utf-8").strip(), tex)
    bib = parse_bib((HERE / "references.bib").read_text(encoding="utf-8"))
    order = []
    for m in re.finditer(re.escape(BS) + r"cite\{([^}]*)\}", tex):
        for k in m.group(1).split(","):
            if k.strip() not in order:
                order.append(k.strip())
    items = "\n".join(f"\\bibitem{{{k}}} {fmt(bib[k])}" for k in order)
    block = f"\\begin{{thebibliography}}{{{len(order)}}}\n{items}\n\\end{{thebibliography}}"
    tex = re.sub(re.escape(BS) + r"bibliographystyle\{[^}]*\}\s*" + re.escape(BS) + r"bibliography\{[^}]*\}",
                 lambda _m: block, tex)
    (HERE / "ieee_standalone.tex").write_text(tex, encoding="utf-8", newline="\n")
    print(f"wrote ieee_standalone.tex ({len(order)} references, {len(tex):,} characters)")


if __name__ == "__main__":
    main()
