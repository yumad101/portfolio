/**
 * Number extraction for the "no made-up numbers" check.
 *
 * Ported from yumad101/sleeper-league-agent, evals/src/graders.ts (`NUM`, `ORDINAL`, `scan`,
 * `extractNumbers`, `round1`). Behavior is intentionally identical so the site and the agent's
 * grounding grader apply one rule:
 *  - a token counts if it has a decimal point or at least 2 digits ("05" counts, "7" does not)
 *  - thousands separators are normalized ("1,847" -> 1847)
 *  - list ordinals at the start of a line are skipped
 *  - signs are dropped (magnitudes only)
 *  - values are compared rounded to 1 decimal
 * Additions here (not in the origin): `flattenNumbers`, `flattenStrings` and `findUngroundedNumbers`
 * (see its comment for what prose may contain).
 */

/** Numeric tokens; a thousands-separated run ("3,277.99") is one token. */
const NUM = /\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?/g;
/** A list ordinal at the start of a line: "1." / "2)", optionally after a bullet. */
const ORDINAL = /^\s*(?:[-*•]\s*)?\d+[.)]\s+/;

export interface Token {
  raw: string;
  value: number;
  /** True when the token has a decimal point or at least two digits. */
  counts: boolean;
}

/** The one scanner behind extractNumbers and findUngroundedNumbers: numeric tokens with list ordinals removed. */
export function* scan(text: string): Generator<Token> {
  for (const line of text.split("\n")) {
    for (const m of line.replace(ORDINAL, "").matchAll(NUM)) {
      const tok = m[0].replace(/,/g, "");
      yield { raw: m[0], value: Number(tok), counts: tok.includes(".") || tok.replace(".", "").length >= 2 };
    }
  }
}

/**
 * Numbers in text. A token counts when it has a decimal point or at least two digits ("05" counts,
 * "7" does not). Thousands separators are normalized, list ordinals at line start are skipped, signs
 * are dropped (magnitudes only). `includeAll` counts every token.
 */
export function extractNumbers(text: string, opts: { ignore?: number[]; includeAll?: boolean } = {}): number[] {
  const ignore = new Set((opts.ignore ?? []).map(round1));
  return [...scan(text)].filter((t) => (opts.includeAll || t.counts) && !ignore.has(round1(t.value))).map((t) => t.value);
}

export const round1 = (n: number): number => Math.round(Math.abs(n) * 10 + 1e-9) / 10;

/** Years are allowed anywhere: 2000-2099. */
export const isYear = (n: number): boolean => Number.isInteger(n) && n >= 2000 && n <= 2099;

/** Every numeric (JSON number) value in a parsed JSON document, at any depth. */
export function flattenNumbers(value: unknown): number[] {
  if (typeof value === "number") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenNumbers);
  if (value && typeof value === "object") return Object.values(value).flatMap(flattenNumbers);
  return [];
}

/** Every string value in a parsed JSON document, at any depth. */
export function flattenStrings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenStrings);
  if (value && typeof value === "object") return Object.values(value).flatMap(flattenStrings);
  return [];
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;
/** A JSX/HTML tag. */
const TAG = /<\/?[A-Za-z][^>]*>/g;
/** A heading's list-number prefix: "## 2. Discovery", "### 12) Next". Not "## 1900 postings". */
const HEADING_PREFIX = /^(#{1,6}\s*)\d{1,2}[.)]\s/gm;
/** Replace a tag with the contents of its {...} attribute expressions, which render; quoted strings are dropped. */
const keepExpressions = (tag: string): string => ` ${[...tag.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1]).join(" ")} `;
const escapeRe = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Raw tokens in `text` that count under the extraction rule but match no data value (rounded to 1
 * decimal) and no year (2000-2099). Before scanning, these are removed (so they never flag):
 *  - data dates: any "YYYY-MM-DD" string value in the data files, as a whole string at digit
 *    boundaries (other dates, and "52026-10-21", still flag)
 *  - URLs (http/https, up to whitespace or a closing bracket/quote)
 *  - the handle "yumad101" (case-insensitive), also inside bare github.com/yumad101/... links
 *  - JSX/HTML tags, keeping the text between them and the contents of {...} attribute expressions
 *    (`<Stat value={1900} />` still flags 1900; `className="w-12"` does not)
 *  - a heading's list-number prefix: one or two digits then "." or ")" ("## 2. Discovery"; not "## 1900 postings")
 * List ordinals at line start and single digits are skipped by the inherited grader rule.
 *
 * Writing prose that passes: use numbers that appear in content/data/*.json, write data dates exactly
 * as they appear there, and spell out other small numbers or keep them to one digit.
 */
export function findUngroundedNumbers(text: string, dataValues: number[], dataStrings: string[] = []): string[] {
  for (const d of new Set(dataStrings.filter((x) => DATE.test(x)))) {
    // Digit boundaries: "52026-10-21" is not the data date "2026-10-21".
    text = text.replace(new RegExp(`(?<!\\d)${escapeRe(d)}(?!\\d)`, "g"), " ");
  }
  text = text
    .replace(/https?:\/\/[^\s)\]"'<>]+/g, " ")
    .replace(/yumad101/gi, " ")
    .replace(TAG, keepExpressions)
    .replace(HEADING_PREFIX, "$1");
  const known = new Set(dataValues.map(round1));
  return [...scan(text)].filter((t) => t.counts && !isYear(t.value) && !known.has(round1(t.value))).map((t) => t.raw);
}
