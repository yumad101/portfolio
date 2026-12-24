import { getProjects, resolveMetric } from "@/lib/projects";

// Bare placeholder: lists projects with their data-backed metric. Not designed; Task 14 replaces it.
export default function Home() {
  return (
    <main className="p-8">
      <ul>
        {getProjects().map((p) => (
          <li key={p.slug}>
            {p.title}: {resolveMetric(p.metric.source)} ({p.metric.label})
          </li>
        ))}
      </ul>
    </main>
  );
}
