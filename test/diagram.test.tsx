import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Diagram, DiagramView } from "@/components/Diagram";
import { getProjects } from "@/lib/projects";

const svgPart = (html: string): string => html.slice(html.indexOf("<svg"), html.indexOf("</svg>"));

describe("Diagram", () => {
  it("draws the Sleeper demo app box only when the project has a demo URL", () => {
    const without = renderToStaticMarkup(<DiagramView name="sleeper-league-agent" demo={false} />);
    expect(without).not.toContain("Demo app");
    expect(without).not.toMatch(/demo app/i);
    const withDemo = renderToStaticMarkup(<DiagramView name="sleeper-league-agent" demo />);
    expect(svgPart(withDemo)).toContain("Demo app");
    expect(withDemo).toContain("and the demo app both run that same loop");
    // one more arrow when the demo is drawn
    const arrows = (h: string) => (h.match(/class="dg-line"/g) ?? []).length;
    expect(arrows(withDemo)).toBe(arrows(without) + 1);
  });

  it("follows the project frontmatter by default", () => {
    const sleeper = getProjects().find((p) => p.slug === "sleeper-league-agent")!;
    const html = renderToStaticMarkup(<Diagram name="sleeper-league-agent" />);
    expect(html.includes("Demo app")).toBe(Boolean(sleeper.demo));
  });

  it("labels with the title and describes with the desc", () => {
    const html = renderToStaticMarkup(<DiagramView name="ai-job-pipeline" />);
    expect(html).toContain('aria-labelledby="dg-job-title"');
    expect(html).toContain('aria-describedby="dg-job-desc"');
    expect(html).toContain('role="img"');
  });

  it("has a legend entry for every box style, including stops and flags", () => {
    const html = renderToStaticMarkup(<DiagramView name="ai-job-pipeline" />);
    for (const label of ["Claude", "Code", "Outside data", "Stops or flags a build"]) expect(html).toContain(label);
    expect(html).toContain('class="dg-stop"');
    expect(renderToStaticMarkup(<DiagramView name="sleeper-league-agent" />)).not.toContain("Stops or flags");
  });

  it("job pipeline: the gate checks every choice, and flagged PDFs are still published", () => {
    const html = renderToStaticMarkup(<DiagramView name="ai-job-pipeline" />);
    expect(html).toContain("Every choice must be");
    expect(html).toContain("still published");
  });

  it("contains no numbers", () => {
    for (const name of ["ai-job-pipeline", "sleeper-league-agent"] as const) {
      const text = renderToStaticMarkup(<DiagramView name={name} demo />).replace(/<[^>]*>/g, " ");
      expect(text, name).not.toMatch(/\d/);
    }
  });
});
