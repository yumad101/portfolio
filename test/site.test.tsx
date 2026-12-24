import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { siteUrl } from "@/lib/site";
import { Metric } from "@/components/Metric";
import { getProjects } from "@/lib/projects";

afterEach(() => vi.unstubAllEnvs());

describe("siteUrl", () => {
  it("uses the deployment URL on previews", () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("VERCEL_URL", "portfolio-abc.vercel.app");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "portfolio.vercel.app");
    expect(siteUrl().href).toBe("https://portfolio-abc.vercel.app/");
  });
  it("uses the production URL in production", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("VERCEL_URL", "portfolio-abc.vercel.app");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "portfolio.vercel.app");
    expect(siteUrl().href).toBe("https://portfolio.vercel.app/");
  });
  it("falls back to localhost off Vercel", () => {
    vi.stubEnv("VERCEL_ENV", "");
    vi.stubEnv("VERCEL_URL", "");
    vi.stubEnv("VERCEL_PROJECT_PRODUCTION_URL", "");
    expect(siteUrl().href).toBe("http://localhost:3000/");
  });
});

describe("Metric", () => {
  it("sets a number as a headline and a string as quiet text", () => {
    const [sleeper, pipeline] = ["sleeper-league-agent", "ai-job-pipeline"].map((s) => getProjects().find((p) => p.slug === s)!);
    const num = renderToStaticMarkup(<Metric project={pipeline!} />);
    expect(num).toContain('class="metric-value"');
    const str = renderToStaticMarkup(<Metric project={sleeper!} />);
    expect(str).toContain('class="metric-text"');
    expect(str).not.toContain('class="metric-value"');
  });
});
