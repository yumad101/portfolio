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
 * Additions here (not in the origin): `flattenNumbers` and `findUngroundedNumbers`.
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

/** Section numbers the case-study headings might use ("## 1. Problem" .. "## 6. ..."), plus 10 and 11 for headroom. */
export const SECTION_NUMBERS: readonly number[] = [1, 2, 3, 4, 5, 6, 10, 11];
/** Years are allowed anywhere: 2000-2099. */
export const isYear = (n: number): boolean => Number.isInteger(n) && n >= 2000 && n <= 2099;

/** Every numeric (JSON number) value in a parsed JSON document, at any depth. */
export function flattenNumbers(value: unknown): number[] {
  if (typeof value === "number") return [value];
  if (Array.isArray(value)) return value.flatMap(flattenNumbers);
  if (value && typeof value === "object") return Object.values(value).flatMap(flattenNumbers);
  return [];
}

/**
 * Raw tokens in `text` that count under the extraction rule but match no data value (rounded to 1
 * decimal), no year, and no section number. URLs are removed before scanning. Empty array means every number is backed by data.
 */
export function findUngroundedNumbers(text: string, dataValues: number[]): string[] {
  // URLs are identifiers, not claims ("github.com/yumad101/..."), so they are not scanned.
  text = text.replace(/https?:\/\/\S+/g, " ");
  const known = new Set([...dataValues, ...SECTION_NUMBERS].map(round1));
  return [...scan(text)].filter((t) => t.counts && !isYear(t.value) && !known.has(round1(t.value))).map((t) => t.raw);
}
