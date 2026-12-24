import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import stats from "@/content/data/job-pipeline-stats.json";
import { loadResults, parseResults } from "@/lib/results";
import { ResultsView } from "@/components/ResultsTable";

const summaryDoc = {
  status: "complete",
  copiedFrom: "yumad101/sleeper-league-agent@abc1234",
  summary: {
    "claude-haiku-5-5": { passRate: 0.8, costPerTask: 0.0123, p50LatencyMs: 1450 },
    "claude-sonnet-5-5": { passRate: 0.9, costPerTask: 0.04, p50LatencyMs: 2210, judgeScore: 4.5 },
  },
};

describe("results model", () => {
  it("job pipeline: every value comes from the data file", () => {
    const r = loadResults("data/job-pipeline-stats.json");
    expect(r.kind).toBe("pipeline");
    if (r.kind !== "pipeline") return;
    expect(r.rows.map((x) => x.value)).toEqual([
      stats.runs,
      stats.postingsStored,
      stats.postingsScored,
      stats.tailoredResumes,
      stats.applications,
      stats.since,
      `${stats.asOf} (${stats.timezone})`,
    ]);
  });

  it("sleeper evals: pending state", () => {
    const r = loadResults("data/sleeper-evals.json");
    expect(r).toEqual({ kind: "pending", status: "evals pending", source: "data/sleeper-evals.json" });
  });

  it("sleeper evals: summary state renders whatever keys exist", () => {
    const r = parseResults("data/sleeper-evals.json", summaryDoc);
    expect(r.kind).toBe("evals");
    if (r.kind !== "evals") return;
    expect(r.columns).toEqual(["passRate", "costPerTask", "p50LatencyMs", "judgeScore"]);
    expect(r.rows[0]).toEqual({ model: "claude-haiku-5-5", values: { passRate: 0.8, costPerTask: 0.0123, p50LatencyMs: 1450 } });
  });

  it("an empty summary is still pending", () => {
    expect(parseResults("data/sleeper-evals.json", { status: "evals pending", summary: {} }).kind).toBe("pending");
  });

  it("rejects an unknown data shape", () => {
    expect(() => parseResults("data/other.json", { foo: 1 })).toThrow();
  });
});

describe("ResultsView", () => {
  it("renders the pending state clearly", () => {
    const html = renderToStaticMarkup(<ResultsView results={loadResults("data/sleeper-evals.json")} />);
    expect(html).toContain("Evals pending");
    expect(html).not.toContain("<table");
    expect(html).not.toContain('role="status"');
    // the status is not repeated when it only says "evals pending"
    expect(html.match(/evals pending/gi)).toHaveLength(1);
    const other = renderToStaticMarkup(<ResultsView results={{ kind: "pending", source: "data/sleeper-evals.json", status: "running on CI" }} />);
    expect(other).toContain("running on CI");
  });

  it("renders a summary table with a column per key and exact values", () => {
    const html = renderToStaticMarkup(<ResultsView results={parseResults("data/sleeper-evals.json", summaryDoc)} />);
    expect(html).toContain("<table");
    expect(html).toMatch(/<caption class="sr-only">[^<]+<\/caption>/);
    for (const s of ["Pass rate", "Cost per task", "p50 latency (ms)", "Judge score", "claude-sonnet-5-5", "0.0123", "1,450", "2,210"]) {
      expect(html).toContain(s);
    }
    // a model missing a key gets an empty-value marker, not a made-up number
    expect(html).toContain('<span class="sr-only">no value</span>');
  });

  it("renders the job pipeline table with the as-of timezone", () => {
    const html = renderToStaticMarkup(<ResultsView results={loadResults("data/job-pipeline-stats.json")} />);
    expect(html).toContain("1,847");
    expect(html).toContain("America/Los_Angeles");
    expect(html).toMatch(/<caption class="sr-only">[^<]+<\/caption>/);
  });
});
