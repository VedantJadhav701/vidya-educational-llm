/**
 * Normalizes model output before Markdown + KaTeX rendering.
 *
 * Small models often emit LaTeX whose backslash escapes were consumed upstream:
 * "\t" became a tab (so "\text" arrives as "ext"), "\r" a carriage return
 * ("\rightarrow" → "ightarrow"), "\f" a form feed ("\frac" → "rac"), and so on.
 * We repair those, but only where no backslash is already present, so correct
 * LaTeX such as "\times" or "\frac{a}{b}" passes through untouched.
 */
const LOST_ESCAPES: [RegExp, string][] = [
  // "\t" eaten as tab
  [/(?<!\\)\t?\bext\{/g, '\\text{'],
  [/(?<!\\)\t?\bimes\b/g, '\\times'],
  [/(?<!\\)\t?\bheta\b/g, '\\theta'],
  [/(?<!\\)\t?\bextbf\{/g, '\\textbf{'],
  // "\r" eaten as carriage return
  [/\r?(?<![\\a-zA-Z])ightarrow\b/g, '\\rightarrow'],
  [/\r?(?<![\\a-zA-Z])ightleftharpoons\b/g, '\\rightleftharpoons'],
  // "\f" eaten as form feed
  [/\f?(?<![\\a-zA-Z])rac\{/g, '\\frac{'],
];

/** Bare command names written without any backslash at all. */
const BARE_COMMANDS: [RegExp, string][] = [
  [/(?<![\\a-zA-Z])frac\{/g, '\\frac{'],
  [/(?<![\\a-zA-Z])sqrt\{/g, '\\sqrt{'],
  [/(?<![\\a-zA-Z])times(?=\s*[\d({\\])/g, '\\times'],
  [/(?<![\\a-zA-Z])rightarrow\b/g, '\\rightarrow'],
];

function repairMath(segment: string): string {
  let out = segment;
  for (const [re, rep] of LOST_ESCAPES) out = out.replace(re, rep);
  for (const [re, rep] of BARE_COMMANDS) out = out.replace(re, rep);
  return out;
}

export function normalizeMarkdown(text: string): string {
  if (!text) return '';

  let s = text.replace(/\r\n/g, '\n');

  // \( \) and \[ \] → remark-math delimiters
  s = s.replace(/\\\(/g, '$').replace(/\\\)/g, '$');
  s = s.replace(/\\\[/g, '$$$$').replace(/\\\]/g, '$$$$');

  // Repair escapes only inside math spans so ordinary prose is never rewritten.
  s = s.replace(/\$\$([\s\S]+?)\$\$/g, (_m, body: string) => `$$${repairMath(body)}$$`);
  s = s.replace(/(?<!\$)\$([^$\n]+?)\$(?!\$)/g, (_m, body: string) => `$${repairMath(body)}$`);

  // Outside math a mangled "\rightarrow" can only have meant an arrow.
  s = s.replace(/\r?(?<![\\a-zA-Z])ightarrow\b/g, '→');
  // Stray carriage returns / tabs left behind by eaten escapes.
  s = s.replace(/[\r\f\x08]/g, '');

  // [IMAGE: ...] and [GRAPH: ...] markers are rendered as media cards, not text.
  s = s.replace(/\[IMAGE:\s*.*?\]/gi, '').replace(/\[GRAPH:\s*.*?\]/gi, '');

  return s.trim();
}
