import fs from "node:fs";
import path from "node:path";

export const RESUME_PATH = "/Yuval_Madne_Resume.pdf";

/** True when the resume PDF is in public/. Pages are static, so this is checked at build time. */
export const hasResume = (): boolean => fs.existsSync(path.join(process.cwd(), "public", RESUME_PATH));

/**
 * Absolute base for Open Graph and metadata URLs. A preview uses its own deployment URL (so its OG images resolve
 * there); production uses the production domain; off Vercel, localhost.
 */
export function siteUrl(): URL {
  const env = process.env;
  const host =
    env.VERCEL_ENV === "preview"
      ? env.VERCEL_URL || env.VERCEL_PROJECT_PRODUCTION_URL
      : env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  return new URL(host ? `https://${host}` : "http://localhost:3000");
}

export const SITE_REPO = "https://github.com/yumad101/portfolio";
