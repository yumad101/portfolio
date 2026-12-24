import localFont from "next/font/local";

/** The one display face, self-hosted from @fontsource (no request to a font CDN at build or run time). */
export const display = localFont({
  src: [
    { path: "../node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-600-normal.woff2", weight: "600" },
    { path: "../node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-700-normal.woff2", weight: "700" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});
