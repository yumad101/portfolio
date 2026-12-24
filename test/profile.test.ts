import { describe, expect, it } from "vitest";
import { profile } from "@/content/profile";
import { contactLinks, isTodo, type Profile } from "@/lib/profile";

const filled: Profile = {
  ...profile,
  email: "someone@example.com",
  linkedin: "https://www.linkedin.com/in/example",
};

describe("profile", () => {
  it("is named Yuval Madne and links the public GitHub", () => {
    expect(profile.name).toBe("Yuval Madne");
    expect(profile.github).toBe("https://github.com/yumad101");
  });

  it("detects TODO placeholders", () => {
    expect(isTodo("TODO(Yuval draft): one-line pitch")).toBe(true);
    expect(isTodo("TODO(Yuval): email")).toBe(true);
    expect(isTodo("A real sentence about TODO lists")).toBe(false);
  });

  it("hides contact links whose value is still a TODO", () => {
    expect(isTodo(profile.email)).toBe(true);
    expect(isTodo(profile.linkedin)).toBe(true);
    expect(contactLinks(profile)).toEqual([{ label: "GitHub", href: "https://github.com/yumad101" }]);
  });

  it("shows email and LinkedIn once they are filled in", () => {
    expect(contactLinks(filled)).toEqual([
      { label: "Email", href: "mailto:someone@example.com" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/example" },
      { label: "GitHub", href: "https://github.com/yumad101" },
    ]);
  });

  it("drops malformed values instead of rendering a broken link", () => {
    const bad = contactLinks({ ...profile, email: "tel:5551234567", linkedin: "javascript:alert(1)" });
    expect(bad.map((l) => l.label)).toEqual(["GitHub"]);
    expect(contactLinks({ ...filled, linkedin: "https://example.com/in/x" }).map((l) => l.label)).toEqual(["Email", "GitHub"]);
    for (const email of ["a@b.co?bcc=x.com", "javascript:alert(1)@x.com", "javascript:a@b.co", "a b@c.co", "a@b", "<a@b.co>"]) {
      expect(contactLinks({ ...filled, email }).map((l) => l.label), email).toEqual(["LinkedIn", "GitHub"]);
    }
    expect(contactLinks({ ...filled, email: "first.last+tag@sub.example.org" })[0]).toEqual({
      label: "Email",
      href: "mailto:first.last+tag@sub.example.org",
    });
  });

  it("never produces a tel: link", () => {
    for (const p of [profile, filled]) for (const l of contactLinks(p)) expect(l.href.startsWith("tel:")).toBe(false);
  });

  it("has three How-I-build paragraphs and four experience lines", () => {
    expect(profile.howIBuild).toHaveLength(3);
    expect(profile.experience).toHaveLength(4);
  });
});
