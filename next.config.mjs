import createMDX from "@next/mdx";

// Frontmatter is parsed twice on purpose: gray-matter in lib/projects.ts (validated by zod, no
// bundler needed, so vitest can read it) and remark-frontmatter + remark-mdx-frontmatter here so
// the MDX compiler accepts the YAML block. Plugins are named as strings so Turbopack can load them.
const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-frontmatter", "remark-mdx-frontmatter"],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "md", "mdx"],
};

export default withMDX(nextConfig);
