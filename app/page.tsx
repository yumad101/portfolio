import { ProjectCard } from "@/components/ProjectCard";
import { Section } from "@/components/Section";
import { profile } from "@/content/profile";
import { contactLinks } from "@/lib/profile";
import { getProjects } from "@/lib/projects";
import { hasResume, RESUME_PATH } from "@/lib/site";

export default function Home() {
  const projects = getProjects();
  const links = contactLinks(profile);
  const resume = hasResume();
  return (
    <main id="main">
      <header className="hero">
        <h1>{profile.name}</h1>
        <p className="pitch">{profile.pitch}</p>
      </header>

      <Section id="projects" title="Projects">
        <div className="projects">
          {projects.map((p) => (
            <ProjectCard key={p.slug} project={p} />
          ))}
        </div>
      </Section>

      <Section id="how" title="How I build with Claude">
        <div className="stack">
          {profile.howIBuild.map((para) => (
            <p key={para}>{para}</p>
          ))}
        </div>
      </Section>

      <Section id="experience" title="Experience in brief">
        <ul className="experience">
          {profile.experience.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </Section>

      <Section id="contact" title={resume ? "Resume and contact" : "Contact"}>
        <ul className="links contact">
          {resume ? (
            <li>
              <a className="primary" href={RESUME_PATH}>
                Resume (PDF)
              </a>
            </li>
          ) : null}
          {links.map((l) => (
            <li key={l.label}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </Section>
    </main>
  );
}
