import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Yuval Madne",
  description: "Portfolio (placeholder; Task 14 builds the real pages).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
