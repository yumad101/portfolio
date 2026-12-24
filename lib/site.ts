import fs from "node:fs";
import path from "node:path";

export const RESUME_PATH = "/Yuval_Madne_Resume.pdf";

/** True when the resume PDF is in public/. Pages are static, so this is checked at build time. */
export const hasResume = (): boolean => fs.existsSync(path.join(process.cwd(), "public", RESUME_PATH));

/** Absolute base for Open Graph URLs: the Vercel deployment when there is one, else localhost. */
export function siteUrl(): URL {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;
  return new URL(host ? `https://${host}` : "http://localhost:3000");
}

export const SITE_REPO = "https://github.com/yumad101/portfolio";
