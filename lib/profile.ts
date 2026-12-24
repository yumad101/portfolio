/**
 * The shape of the personal copy in content/profile.ts, and the rules for showing it.
 * Yuval writes every value; until he does, each is a visible "TODO(...)" placeholder.
 */
export interface Profile {
  name: string;
  /** One line under the name on the home page. */
  pitch: string;
  /** "How I build with Claude": three short paragraphs. */
  howIBuild: readonly [string, string, string];
  /** "Experience in brief": four lines, from the master resume. */
  experience: readonly [string, string, string, string];
  /** A plain address, e.g. name@domain. Rendered as mailto: once filled in. */
  email: string;
  /** A https://www.linkedin.com/in/... URL. */
  linkedin: string;
  github: string;
}

export interface ContactLink {
  label: string;
  href: string;
}

/** True while a value is still a placeholder. */
export const isTodo = (value: string): boolean => /\bTODO\(/.test(value);

const EMAIL = /^[^\s@:/]+@[^\s@:/]+\.[a-z]{2,}$/i;
const LINKEDIN = /^https:\/\/(www\.)?linkedin\.com\/in\/[\w-]+\/?$/;
const GITHUB = /^https:\/\/github\.com\/[\w-]+\/?$/;

/**
 * Contact links in display order. A value that is still a TODO, or does not look like what it should be, is left out,
 * so a deploy never shows a broken mailto. There is never a phone link.
 */
export function contactLinks(p: Profile): ContactLink[] {
  const links: ContactLink[] = [];
  if (!isTodo(p.email) && EMAIL.test(p.email)) links.push({ label: "Email", href: `mailto:${p.email}` });
  if (!isTodo(p.linkedin) && LINKEDIN.test(p.linkedin)) links.push({ label: "LinkedIn", href: p.linkedin });
  if (!isTodo(p.github) && GITHUB.test(p.github)) links.push({ label: "GitHub", href: p.github });
  return links;
}
