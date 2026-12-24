import { resolveMetric, type Project } from "@/lib/projects";
import { formatValue } from "@/lib/results";

/** A project's headline metric, resolved from its data file. A number is set large; a status string stays quiet. */
export function Metric({ project }: { project: Project }) {
  const value = resolveMetric(project.metric.source);
  return (
    <p className="metric" data-testid="metric">
      <span className={typeof value === "number" ? "metric-value" : "metric-text"}>{formatValue(value)}</span>
      <span className="metric-label">{project.metric.label}</span>
    </p>
  );
}
