import type { Profile } from "@/lib/profile";

/**
 * Every piece of personal copy on the site, in one place. Yuval writes these; Claude does not.
 * A value that starts with "TODO(" shows as-is on the page (pitch, paragraphs, experience) or is hidden (email,
 * LinkedIn) until it is replaced. Numbers here are checked like case-study prose: they must appear in
 * content/data/*.json (see test/content.test.ts). No phone number, ever.
 */
export const profile: Profile = {
  name: "Yuval Madne",
  pitch: "TODO(Yuval draft): one-line pitch",
  howIBuild: [
    "TODO(Yuval draft): How I build with Claude, paragraph one",
    "TODO(Yuval draft): How I build with Claude, paragraph two",
    "TODO(Yuval draft): How I build with Claude, paragraph three",
  ],
  experience: [
    "TODO(Yuval draft): experience line one, from the master resume",
    "TODO(Yuval draft): experience line two, from the master resume",
    "TODO(Yuval draft): experience line three, from the master resume",
    "TODO(Yuval draft): experience line four, from the master resume",
  ],
  email: "TODO(Yuval): email address",
  linkedin: "TODO(Yuval): LinkedIn URL",
  github: "https://github.com/yumad101",
};
