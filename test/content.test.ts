import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { getProjects, resolveMetric, SECTION_HEADINGS, Project } from "@/lib/projects";
import { extractNumbers, flattenNumbers, flattenStrings, findUngroundedNumbers } from "@/lib/numbers";
import { profile } from "@/content/profile";

const ROOT = path.join(__dirname, "..");
const PROJECT_DIR = path.join(ROOT, "content/projects");
const DATA_DIR = path.join(ROOT, "content/data");
const mdxFiles = fs.readdirSync(PROJECT_DIR).filter((f) => f.endsWith(".mdx"));

const dataDocs = (): unknown[] =>
  fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(fs.readFileSync(path.join(DATA_DIR, f), "utf8")));
const dataNumbers = (): number[] => dataDocs().flatMap(flattenNumbers);
const dataStrings = (): string[] => dataDocs().flatMap(flattenStrings);
const ungrounded = (text: string): string[] => findUngroundedNumbers(text, dataNumbers(), dataStrings());

describe("content model", () => {
  it("every project frontmatter is valid", () => {
    expect(mdxFiles.length).toBeGreaterThanOrEqual(2);
    for (const f of mdxFiles) {
      const { data } = matter(fs.readFileSync(path.join(PROJECT_DIR, f), "utf8"));
      const parsed = Project.safeParse(data);
      expect(parsed.success, `${f}: ${parsed.success ? "" : parsed.error.message}`).toBe(true);
      expect(data.slug).toBe(f.replace(/\.mdx$/, ""));
    }
    expect(getProjects().map((p) => p.order)).toEqual([1, 2]);
  });

  it("rejects a problem over 140 chars", () => {
    const base = getProjects()[0]!;
    expect(Project.safeParse({ ...base, problem: "x".repeat(141) }).success).toBe(false);
  });

  it("every metric source resolves", () => {
    for (const p of getProjects()) {
      const v = resolveMetric(p.metric.source);
      expect(["string", "number"]).toContain(typeof v);
    }
    expect(() => resolveMetric("data/job-pipeline-stats.json#nope.missing")).toThrow();
    expect(() => resolveMetric("data/missing.json#x")).toThrow();
  });

  it("every case study has the six section headings", () => {
    for (const f of mdxFiles) {
      const { content } = matter(fs.readFileSync(path.join(PROJECT_DIR, f), "utf8"));
      const headings = [...content.matchAll(/^## (.+)$/gm)].map((m) => m[1]!.trim());
      expect(headings, f).toEqual([...SECTION_HEADINGS]);
    }
  });

  it("numbers in case-study prose appear in data files", () => {
    for (const f of mdxFiles) {
      // Whole file: frontmatter strings show up on cards, so they are scanned too.
      const text = fs.readFileSync(path.join(PROJECT_DIR, f), "utf8");
      expect(ungrounded(text), f).toEqual([]);
    }
  });

  it("numbers in the home-page copy (content/profile.ts) appear in data files", () => {
    const strings = flattenStrings(profile);
    expect(strings.length).toBeGreaterThanOrEqual(10);
    for (const s of strings) expect(ungrounded(s), s).toEqual([]);
  });

  it("the profile check catches an ungrounded number (negative test)", () => {
    const edited = { ...profile, pitch: "Shipped 37 agents", experience: [...profile.experience.slice(0, 3), "Led 12 people"] };
    expect(flattenStrings(edited).flatMap(ungrounded)).toEqual(["37", "12"]);
  });

  it("the profile has no phone number or tel: link", () => {
    const text = flattenStrings(profile).join("\n");
    expect(text).not.toMatch(/tel:/i);
    expect(text).not.toMatch(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  });

  it("flags a number that is not in the data files (negative test)", () => {
    const fixture = "---\ntitle: Demo\n---\n## Results\nThe agent answered 97.5 questions and cost 1,234 dollars in 2026.\n";
    expect(ungrounded(fixture)).toEqual(["97.5", "1,234"]);
    // grounded values, years, and one-digit counts pass
    expect(ungrounded("603 resumes from 65 runs in 2026, 3 tags")).toEqual([]);
  });
});

describe("extractNumbers (ported from the agent repo)", () => {
  it("applies the shared rule", () => {
    expect(extractNumbers("7 items, 05 and 1,847 and 3.5")).toEqual([5, 1847, 3.5]);
    expect(extractNumbers("1. first\n2) second 40")).toEqual([40]);
    expect(extractNumbers("-12 and +8.0")).toEqual([12, 8]);
    expect(extractNumbers("7", { includeAll: true })).toEqual([7]);
  });
});

describe("number check allowances", () => {
  it("allows data dates as whole strings, flags other dates", () => {
    expect(ungrounded("since 2026-10-21, as of 2026-12-23")).toEqual([]);
    expect(ungrounded("since 2026-11-02")).toEqual(["11", "02"]);
  });
  it("no free pass for 10 or 11", () => {
    expect(ungrounded("10x faster")).toEqual(["10"]);
    expect(ungrounded("11 runs")).toEqual(["11"]);
  });
  it("allows a heading number prefix only", () => {
    expect(ungrounded("## 2. Discovery\n### 3) Next\n## 12. Later")).toEqual([]);
  });
  it("a heading prefix is one or two digits plus . or ) (not any leading number)", () => {
    expect(ungrounded("## 1900 postings")).toEqual(["1900"]);
    expect(ungrounded("## 1900. postings")).toEqual(["1900"]);
    expect(ungrounded("### 44 applications")).toEqual([]); // grounded value, still fine
    expect(ungrounded("## 37 things")).toEqual(["37"]);
  });
  it("ignores digits inside URLs but not a number after one", () => {
    expect(ungrounded("see https://github.com/yumad101/x7a9")).toEqual([]);
    expect(ungrounded("(https://a.com)\u20141,900 postings")).toEqual(["1,900"]);
  });
  it("ignores the handle, even in a bare link", () => {
    expect(ungrounded("github.com/yumad101/repo and YuMad101")).toEqual([]);
  });
  it("ignores markup but keeps text between tags", () => {
    expect(ungrounded('<Callout className="w-12">1,900 postings</Callout>')).toEqual(["1,900"]);
  });
  it("keeps numbers inside {...} attribute expressions, drops quoted attribute strings", () => {
    expect(ungrounded("<Stat value={1900} />")).toEqual(["1900"]);
    expect(ungrounded('<Callout size={24} className="w-12">1,900 postings</Callout>')).toEqual(["24", "1,900"]);
    expect(ungrounded('<div className="w-12 h-16" data-x="99">text</div>')).toEqual([]);
    expect(ungrounded("<Stat value={603} />")).toEqual([]);
  });
  it("strips a data date only at digit boundaries", () => {
    expect(ungrounded("ref 52026-10-21")).toEqual(["52026", "10", "21"]);
    expect(ungrounded("2026-10-2133")).toEqual(["10", "2133"]);
    expect(ungrounded("(2026-10-21).")).toEqual([]);
  });
});

describe("resolveMetric errors", () => {
  it("throws on a malformed source", () => {
    for (const bad of ["nohash", "data/job-pipeline-stats.json#", "other/x.json#a", "#a"]) {
      expect(() => resolveMetric(bad), bad).toThrow();
    }
  });
  it("throws on a non-scalar value", () => {
    expect(() => resolveMetric("data/sleeper-evals.json#copiedFrom")).toThrow(); // null
  });
});
