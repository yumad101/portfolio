import type { Project } from "@/lib/projects";
import { Metric } from "./Metric";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="project" data-testid="project-card" aria-labelledby={`${project.slug}-title`}>
      <h3 id={`${project.slug}-title`}>{project.title}</h3>
      <p className="problem">{project.problem}</p>
      <Metric project={project} />
      <ul className="tags" aria-label="Tags">
        {project.tags.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      <ul className="links">
        <li>
          <a className="primary" href={`/projects/${project.slug}`}>
            Case study<span className="sr-only">: {project.title}</span>
          </a>
        </li>
        <li>
          <a href={project.repo}>
            Repo<span className="sr-only">: {project.title}</span>
          </a>
        </li>
        {project.demo ? (
          <li>
            <a href={project.demo}>
              Demo<span className="sr-only">: {project.title}</span>
            </a>
          </li>
        ) : null}
      </ul>
    </article>
  );
}
