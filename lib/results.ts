import fs from "node:fs";
import path from "node:path";
import { z } from "zod";

/**
 * Results tables for the case studies. Every value shown comes from a committed data file in content/data/;
 * this module only picks labels and order.
 */

const JobPipelineStats = z.object({
  asOf: z.string(),
  timezone: z.string(),
  runs: z.number(),
  postingsStored: z.number(),
  postingsScored: z.number(),
  tailoredResumes: z.number(),
  applications: z.number(),
  since: z.string(),
  copiedFrom: z.string().nullable().optional(),
});

type Scalar = string | number | null;

const EvalSummary = z.record(z.string(), z.record(z.string(), z.union([z.string(), z.number(), z.null()])));
const SleeperEvals = z.object({
  status: z.string(),
  copiedFrom: z.string().nullable().optional(),
  /** Per model, e.g. { "claude-haiku-5-5": { passRate, costPerTask, p50LatencyMs } }. Absent while evals are pending. */
  summary: EvalSummary.optional(),
});

export type Results =
  | { kind: "pipeline"; source: string; asOf: string; copiedFrom: string | null; rows: { label: string; value: Scalar }[] }
  | { kind: "pending"; source: string; status: string }
  | { kind: "evals"; source: string; status: string; copiedFrom: string | null; columns: string[]; rows: { model: string; values: Record<string, Scalar> }[] };

/** Turn a parsed data document into a table model. Throws on a shape it does not know. */
export function parseResults(source: string, doc: unknown): Results {
  const pipeline = JobPipelineStats.safeParse(doc);
  if (pipeline.success) {
    const d = pipeline.data;
    return {
      kind: "pipeline",
      source,
      asOf: d.asOf,
      copiedFrom: d.copiedFrom ?? null,
      // Labels follow the ai-job-pipeline README's table.
      rows: [
        { label: "Pipeline runs", value: d.runs },
        { label: "Postings kept after the prefilter", value: d.postingsStored },
        { label: "Postings scored by Claude", value: d.postingsScored },
        { label: "Tailored resumes", value: d.tailoredResumes },
        { label: "Applications", value: d.applications },
        { label: "Counting from", value: d.since },
        { label: "As of", value: `${d.asOf} (${d.timezone})` },
      ],
    };
  }
  const evals = SleeperEvals.safeParse(doc);
  if (evals.success) {
    const { status, summary, copiedFrom } = evals.data;
    const models = Object.entries(summary ?? {});
    if (models.length === 0) return { kind: "pending", source, status };
    const columns = [...new Set(models.flatMap(([, v]) => Object.keys(v)))];
    return {
      kind: "evals",
      source,
      status,
      copiedFrom: copiedFrom ?? null,
      columns,
      rows: models.map(([model, values]) => ({ model, values })),
    };
  }
  throw new Error(`Unknown results shape in ${source}`);
}

/** Read "data/<file>.json" from content/ and build its table model. */
export function loadResults(source: string): Results {
  if (!/^data\/[\w.-]+\.json$/.test(source)) throw new Error(`Bad results source: ${source}`);
  const full = path.join(process.cwd(), "content", source);
  return parseResults(source, JSON.parse(fs.readFileSync(full, "utf8")));
}

const KNOWN_LABELS: Record<string, string> = {
  passRate: "Pass rate",
  costPerTask: "Cost per task",
  costPerTaskUsd: "Cost per task (USD)",
  p50LatencyMs: "p50 latency (ms)",
  p50Latency: "p50 latency",
  p95LatencyMs: "p95 latency (ms)",
};

/** A readable column label for a summary key: known keys by name, others from camelCase. */
export function columnLabel(key: string): string {
  if (KNOWN_LABELS[key]) return KNOWN_LABELS[key];
  const words = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const NUMBER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 20 });

/** Display form of a value: grouping separators only. Never rounds, scales or converts units. */
export const formatValue = (v: Scalar): string => (typeof v === "number" ? NUMBER.format(v) : (v ?? ""));
