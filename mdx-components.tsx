import type { MDXComponents } from "mdx/types";
import { Diagram } from "@/components/Diagram";
import { ResultsTable } from "@/components/ResultsTable";

/** Components available in every case-study MDX file. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components, Diagram, ResultsTable };
}
