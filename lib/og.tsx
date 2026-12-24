import fs from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

const font = (weight: 600 | 700) =>
  fs.readFileSync(path.join(process.cwd(), `node_modules/@fontsource/schibsted-grotesk/files/schibsted-grotesk-latin-${weight}-normal.woff`));

/** The shared Open Graph card: a big line of text and a small one. Name and project title only. */
export function ogImage(big: string, small?: string): ImageResponse {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          padding: "80px 88px",
          background: "#f4f6f5",
          color: "#17232b",
          fontFamily: "Schibsted Grotesk",
          borderLeft: "16px solid #0e6e5c",
        }}
      >
        {small ? <div style={{ fontSize: 40, fontWeight: 600, color: "#56646d", marginBottom: 20 }}>{small}</div> : null}
        <div style={{ fontSize: 112, fontWeight: 700, letterSpacing: "-0.035em", lineHeight: 1 }}>{big}</div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Schibsted Grotesk", data: font(600), weight: 600, style: "normal" },
        { name: "Schibsted Grotesk", data: font(700), weight: 700, style: "normal" },
      ],
    },
  );
}
