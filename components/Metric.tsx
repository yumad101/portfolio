import { resolveMetric, type Project } from "@/lib/projects";
import { formatValue } from "@/lib/results";

/** A project's headline number, resolved from its data file. */
export function Metric({ project }: { project: Project }) {
  return (
    <p className="metric" data-testid="metric">
      <span className="metric-value">{formatValue(resolveMetric(project.metric.source))}</span>
      <span className="metric-label">{project.metric.label}</span>
    </p>
  );
}
