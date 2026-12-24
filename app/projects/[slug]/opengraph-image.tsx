import { profile } from "@/content/profile";
import { OG_SIZE, ogImage } from "@/lib/og";
import { getProjects } from "@/lib/projects";

export const alt = "Case study";
export const size = OG_SIZE;
export const contentType = "image/png";

export function generateStaticParams() {
  return getProjects().map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProjects().find((p) => p.slug === slug);
  return ogImage(project?.title ?? profile.name, profile.name);
}
