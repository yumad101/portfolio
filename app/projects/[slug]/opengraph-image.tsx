import { profile } from "@/content/profile";
import { OG_SIZE, ogImage } from "@/lib/og";
import { getProjects } from "@/lib/projects";

export const contentType = "image/png";

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

const titleFor = (slug: string): string => getProjects().find((p) => p.slug === slug)?.title ?? profile.name;

/** One card per case study, with an alt that names the project. */
export function generateImageMetadata({ params }: { params: { slug: string } }) {
  return [{ id: "card", alt: `${titleFor(params.slug)}, a case study by ${profile.name}`, size: OG_SIZE, contentType }];
}

export default async function Image({ params }: { params: Promise<{ slug: string }>; id: Promise<string> }) {
  const { slug } = await params;
  return ogImage(titleFor(slug), profile.name);
}
