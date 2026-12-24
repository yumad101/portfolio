import type { Metadata } from "next";
import { Metric } from "@/components/Metric";
import { profile } from "@/content/profile";
import { isTodo } from "@/lib/profile";
import { getProject, getProjects, resolveMetric } from "@/lib/projects";

type Params = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const { meta } = await getProject(slug);
  const description = isTodo(meta.problem) ? `${meta.title}: a case study by ${profile.name}` : meta.problem;
  return { title: meta.title, description, openGraph: { title: meta.title, description, type: "article" } };
}

export default async function CaseStudy({ params }: Params) {
  const { slug } = await params;
  const { meta, Content } = await getProject(slug);
  return (
    <>
      <nav className="crumb" aria-label="Site">
        <a href="/">{profile.name}</a>
      </nav>
      <main id="main">
        <header className="case-head">
          <h1>{meta.title}</h1>
          <p className="problem">{meta.problem}</p>
        </header>
        <div className="case">
          <aside className="facts" aria-label="Project facts">
            {/* A status string ("evals pending") is already stated in Results; only a number earns the rail. */}
            {typeof resolveMetric(meta.metric.source) === "number" ? <Metric project={meta} /> : null}
            <ul className="tags" aria-label="Tags">
              {meta.tags.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <ul className="links">
              <li>
                <a className="primary" href={meta.repo}>
                  Repo<span className="sr-only">: {meta.title}</span>
                </a>
              </li>
              {meta.demo ? (
                <li>
                  <a href={meta.demo}>
                    Demo<span className="sr-only">: {meta.title}</span>
                  </a>
                </li>
              ) : null}
            </ul>
          </aside>
          <article className="prose">
            <Content />
          </article>
        </div>
      </main>
    </>
  );
}
