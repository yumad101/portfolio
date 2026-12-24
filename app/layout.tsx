import type { Metadata, Viewport } from "next";
import { profile } from "@/content/profile";
import { isTodo } from "@/lib/profile";
import { siteUrl, SITE_REPO } from "@/lib/site";
import { display } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: profile.name, template: `%s | ${profile.name}` },
  // The description is Yuval's pitch once he writes it; until then, just the name.
  description: isTodo(profile.pitch) ? `Portfolio of ${profile.name}` : profile.pitch,
  openGraph: { siteName: profile.name, type: "website" },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f6f5" },
    { media: "(prefers-color-scheme: dark)", color: "#12191d" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={display.variable}>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="page">
          {children}
          <footer className="site-footer">
            <p>
              Built with Claude. <a href={SITE_REPO}>Site source</a>
            </p>
          </footer>
        </div>
      </body>
    </html>
  );
}
