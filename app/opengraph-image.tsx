import { profile } from "@/content/profile";
import { OG_SIZE, ogImage } from "@/lib/og";

export const alt = profile.name;
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogImage(profile.name);
}
