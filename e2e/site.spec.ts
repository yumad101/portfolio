import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { SECTION_HEADINGS } from "../lib/projects";

const CASE_STUDIES = ["/projects/sleeper-league-agent", "/projects/ai-job-pipeline"];
const PAGES = ["/", ...CASE_STUDIES];

test("home shows ≥2 cards with metrics", async ({ page }) => {
  await page.goto("/");
  const cards = page.getByTestId("project-card");
  expect(await cards.count()).toBeGreaterThanOrEqual(2);
  for (const card of await cards.all()) {
    await expect(card.getByRole("heading", { level: 3 })).not.toBeEmpty();
    await expect(card.getByTestId("metric").locator(".metric-value, .metric-text")).not.toBeEmpty();
    await expect(card.getByRole("link", { name: /^Case study/ })).toHaveAttribute("href", /^\/projects\//);
  }
});

test("case study shows six headings", async ({ page }) => {
  for (const url of CASE_STUDIES) {
    await page.goto(url);
    await expect(page.locator("article h2")).toHaveText([...SECTION_HEADINGS]);
    await expect(page.locator('figure.diagram svg[role="img"]')).toBeVisible();
  }
});

test("no horizontal scroll at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const url of PAGES) {
    await page.goto(url);
    const { scroll, client } = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }));
    expect(scroll, url).toBeLessThanOrEqual(client);
  }
});

test("resume PDF returns 200", async ({ request }) => {
  test.skip(!fs.existsSync(path.join(process.cwd(), "public/Yuval_Madne_Resume.pdf")), "resume PDF added at Task 17");
  const res = await request.get("/Yuval_Madne_Resume.pdf");
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("application/pdf");
});

test("no tel: links", async ({ page }) => {
  for (const url of PAGES) {
    await page.goto(url);
    await expect(page.locator('a[href^="tel:" i]')).toHaveCount(0);
    // Every href on the page, not the text, so a word like "Intel:" cannot trip it.
    const hrefs = await page.locator("[href]").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
    expect(hrefs.filter((h) => /^\s*tel:/i.test(h)), url).toEqual([]);
  }
});
