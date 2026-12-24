import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { ComponentType } from "react";
import { z } from "zod";

/** The six required case-study headings, in order. */
export const SECTION_HEADINGS = [
  "Problem",
  "Discovery",
  "Architecture",
  "How I tested it",
  "Results",
  "What I'd do next",
] as const;

export const Project = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  problem: z.string().min(1).max(140),
  tags: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
  /** Never a typed-in value: `source` points into a committed data file, "data/<file>.json#<dot.path>". */
  metric: z.object({
    label: z.string().min(1),
    source: z.string().regex(/^data\/[\w.-]+\.json#[\w.-]+$/),
  }),
  repo: z.string().url(),
  demo: z.string().url().optional(),
  order: z.number().int(),
});
export type Project = z.infer<typeof Project>;

const CONTENT = () => path.join(process.cwd(), "content");

/** All projects, validated, sorted by `order`. Throws on invalid frontmatter. */
export function getProjects(): Project[] {
  const dir = path.join(CONTENT(), "projects");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => Project.parse(matter(fs.readFileSync(path.join(dir, f), "utf8")).data))
    .sort((a, b) => a.order - b.order);
}

/**
 * One project plus its compiled MDX body. Async because the MDX module is loaded with a dynamic
 * import (a sync version would need a hand-maintained import map per project).
 */
export async function getProject(slug: string): Promise<{ meta: Project; Content: ComponentType }> {
  const meta = getProjects().find((p) => p.slug === slug);
  if (!meta) throw new Error(`Unknown project: ${slug}`);
  const mod = (await import(`@/content/projects/${slug}.mdx`)) as { default: ComponentType };
  return { meta, Content: mod.default };
}

/** Resolve "data/<file>.json#<dot.path>" to the value in the committed data file. Throws if missing. */
export function resolveMetric(source: string): string | number {
  const [file, dotPath] = source.split("#");
  if (!file || !dotPath || !file.startsWith("data/")) throw new Error(`Bad metric source: ${source}`);
  const full = path.join(CONTENT(), file);
  if (!fs.existsSync(full)) throw new Error(`Metric file not found: ${file}`);
  let cur: unknown = JSON.parse(fs.readFileSync(full, "utf8"));
  for (const key of dotPath.split(".")) {
    if (cur === null || typeof cur !== "object" || !(key in cur)) throw new Error(`Metric path missing: ${source}`);
    cur = (cur as Record<string, unknown>)[key];
  }
  if (typeof cur !== "string" && typeof cur !== "number") throw new Error(`Metric is not a string or number: ${source}`);
  return cur;
}
