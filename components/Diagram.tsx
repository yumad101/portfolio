import { getProjects } from "@/lib/projects";

/**
 * Architecture diagrams as static inline SVG: no client JS, coloured by the CSS tokens so they follow the colour
 * scheme. Facts only, and no numbers: every number on the site comes from a data file.
 *
 * Sources: ai-job-pipeline docs/architecture.md and README; sleeper-league-agent README and packages/{sleeper,tools,
 * mcp-server,agent}, evals/, skill/.
 */

type Kind = "code" | "claude" | "external" | "stop";

interface Node {
  x: number;
  y: number;
  w: number;
  title: string;
  sub?: string[];
  kind: Kind;
  gate?: boolean;
  pad?: number;
}

const W = 380;
const GAP = 26;
const TITLE_BASELINE = 22;
const SUB_FIRST = 17;
const SUB_STEP = 15;
const BOTTOM = 12;

const nodeH = (n: Pick<Node, "sub">): number =>
  TITLE_BASELINE + (n.sub?.length ? SUB_FIRST + SUB_STEP * (n.sub.length - 1) : 0) + BOTTOM;

const KIND_CLASS: Record<Kind, string> = {
  code: "dg-box",
  claude: "dg-claude",
  external: "dg-external",
  stop: "dg-stop",
};

function Box({ n }: { n: Node }) {
  const h = nodeH(n);
  const pad = n.pad ?? (n.gate ? 20 : 12);
  const cls = KIND_CLASS[n.kind];
  const shape = n.gate ? (
    <polygon
      className={cls}
      points={`${n.x + 12},${n.y} ${n.x + n.w - 12},${n.y} ${n.x + n.w},${n.y + h / 2} ${n.x + n.w - 12},${n.y + h} ${n.x + 12},${n.y + h} ${n.x},${n.y + h / 2}`}
    />
  ) : (
    <rect className={cls} x={n.x} y={n.y} width={n.w} height={h} rx={4} />
  );
  return (
    <g>
      {shape}
      <text className="dg-title" x={n.x + pad} y={n.y + TITLE_BASELINE}>
        {n.title}
      </text>
      {n.sub?.map((line, i) => (
        <text key={line} className="dg-sub" x={n.x + pad} y={n.y + TITLE_BASELINE + SUB_FIRST + SUB_STEP * i}>
          {line}
        </text>
      ))}
    </g>
  );
}

function Arrow({ id, d }: { id: string; d: string }) {
  return <path className="dg-line" d={d} markerEnd={`url(#${id}-arrow)`} />;
}

function Frame({ id, title, desc, height, children }: { id: string; title: string; desc: string; height: number; children: React.ReactNode }) {
  return (
    <svg role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-desc`} viewBox={`0 0 ${W} ${height}`} xmlns="http://www.w3.org/2000/svg">
      <title id={`${id}-title`}>{title}</title>
      <desc id={`${id}-desc`}>{desc}</desc>
      <defs>
        <marker id={`${id}-arrow`} viewBox="0 0 8 8" refX="7.5" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M0,0 L8,4 L0,8 z" fill="currentColor" />
        </marker>
      </defs>
      {children}
    </svg>
  );
}

const bottom = (n: Node): number => n.y + nodeH(n);
const midY = (n: Node): number => n.y + nodeH(n) / 2;

/** Lay out a column of nodes top to bottom with GAP between them. */
function column<T extends Omit<Node, "y">>(start: number, nodes: T[]): (T & { y: number })[] {
  let y = start;
  return nodes.map((n) => {
    const placed = { ...n, y };
    y += nodeH(n) + GAP;
    return placed;
  });
}

function JobPipelineDiagram() {
  const id = "dg-job";
  const MAIN = { x: 1, w: 228 };
  const SIDE = { x: 246, w: 133 };
  const main = column(1, [
    { ...MAIN, kind: "external", title: "Sources", sub: ["LinkedIn, company job boards,", "Hacker News, YC jobs"] },
    { ...MAIN, kind: "code", title: "Dedupe and prefilter", sub: ["Hard rules in code: title,", "company, location, years asked"] },
    { ...MAIN, kind: "claude", title: "Claude scores every posting", sub: ["Fit score, reasons, caveats"] },
    { ...MAIN, kind: "code", title: "Select", sub: ["Run cap and fit floor, in code"] },
    { ...MAIN, kind: "claude", title: "Claude tailors each resume", sub: ["Chooses bullets by key", "from the library"] },
    { ...MAIN, kind: "code", gate: true, title: "Validation gate", sub: ["Every choice must be", "in the library"] },
    { ...MAIN, kind: "code", title: "Build the PDF", sub: ["Render, compile, trim", "toward one page"] },
    { ...MAIN, kind: "code", title: "Publish", sub: ["Dashboard for review;", "applying is by hand"] },
  ] satisfies Omit<Node, "y">[]);
  const gate = main[5]!;
  const build = main[6]!;
  const sideFor = (anchor: Node, n: Omit<Node, "y" | "x" | "w">): Node => ({ ...SIDE, ...n, y: midY(anchor) - nodeH(n) / 2 });
  const rejected = sideFor(gate, { kind: "stop", title: "Rejected", sub: ["Build stops,", "nothing renders"] });
  const flagged = sideFor(build, { kind: "stop", title: "Over a page", sub: ["Kept and flagged,", "still published"] });
  const publish = main[7]!;
  const cx = MAIN.x + MAIN.w / 2;
  const height = bottom(main[main.length - 1]!) + 2;

  return (
    <Frame
      id={id}
      height={height}
      title="AI job pipeline: one run, from sources to the dashboard"
      desc="Sources feed a dedupe and prefilter step with hard rules in code. Claude scores every remaining posting with a fit score, reasons and caveats. Code selects postings under the run cap and fit floor. Claude tailors each selected resume by choosing bullets by key from the library. A validation gate rejects any choice that is not in the library, and the build stops before anything renders. The build renders and compiles the PDF and trims toward one page; if the trims run out it keeps the PDF, flags it, and still publishes it. Results are published to a dashboard, and applying is done by hand."
    >
      {main.slice(0, -1).map((n, i) => (
        <Arrow key={n.title} id={id} d={`M${cx},${bottom(n)} V${main[i + 1]!.y - 1}`} />
      ))}
      <Arrow id={id} d={`M${MAIN.x + MAIN.w},${midY(gate)} H${SIDE.x - 1}`} />
      <Arrow id={id} d={`M${MAIN.x + MAIN.w},${midY(build)} H${SIDE.x - 1}`} />
      <Arrow id={id} d={`M${SIDE.x + SIDE.w / 2},${bottom(flagged)} V${midY(publish)} H${MAIN.x + MAIN.w + 1}`} />
      {main.map((n) => (
        <Box key={n.title} n={n} />
      ))}
      <Box n={rejected} />
      <Box n={flagged} />
    </Frame>
  );
}

function SleeperAgentDiagram({ demo }: { demo: boolean }) {
  const id = "dg-sleeper";
  const FULL = { x: 1, w: 378 };
  const api: Node = { x: 1, w: 181, y: 1, kind: "external", title: "Sleeper API", sub: ["Live, read-only"] };
  const fixtures: Node = { x: 198, w: 181, y: 1, kind: "code", title: "Recorded fixtures", sub: ["Anonymized when recorded"] };
  const client: Node = { ...FULL, y: bottom(api) + GAP, kind: "code", title: "Sleeper client", sub: ["One source interface for live data or fixtures"] };
  const tools: Node = { ...FULL, y: bottom(client) + GAP, kind: "code", title: "Shared tool definitions", sub: ["One read-only set, used by both paths below"] };
  const row4 = bottom(tools) + GAP;
  const mcp: Node = { x: 1, w: 117, y: row4, pad: 10, kind: "code", title: "MCP server", sub: ["Claude Code,", "Claude Desktop"] };
  const agent: Node = { x: 130, w: 249, y: row4, kind: "claude", title: "Agent loop", sub: ["runAgent on the Messages API,", "with tool use"] };
  const row5 = bottom(agent) + GAP;
  const skill: Node = { x: 1, w: 117, y: row5, pad: 10, kind: "claude", title: "Claude Skill", sub: ["Weekly league", "review"] };
  // The demo box is drawn only when the project has a demo URL; without it the eval harness takes the full width.
  const evals: Node = { x: 130, w: demo ? 118 : 249, y: row5, pad: 10, kind: "code", title: "Eval harness", sub: ["Golden cases,", "graders, report"] };
  const demoBox: Node = { x: 261, w: 118, y: row5, pad: 10, kind: "code", title: "Demo app", sub: ["Next.js, same", "loop as evals"] };
  const cx = (n: Node): number => n.x + n.w / 2;
  const down = (from: Node, to: Node, x: number): string => `M${x},${bottom(from)} V${to.y - 1}`;
  const height = bottom(skill) + 2;

  return (
    <Frame
      id={id}
      height={height}
      title="Sleeper league agent: one set of tools behind both the MCP server and the agent loop"
      desc={`The live Sleeper API, or fixtures that are anonymized when recorded, feed one Sleeper client with a single source interface. One shared, read-only set of tool definitions sits on top of it. The MCP server exposes those tools to Claude Code and Claude Desktop, where a Claude Skill runs a weekly league review. The same tools drive the agent loop, runAgent, on the Messages API with tool use. ${
        demo
          ? "The eval harness, with golden cases, graders and a report, and the demo app both run that same loop."
          : "The eval harness, with golden cases, graders and a report, runs that same loop."
      }`}
    >
      <Arrow id={id} d={down(api, client, cx(api))} />
      <Arrow id={id} d={down(fixtures, client, cx(fixtures))} />
      <Arrow id={id} d={down(client, tools, cx(client))} />
      <Arrow id={id} d={down(tools, mcp, cx(mcp))} />
      <Arrow id={id} d={down(tools, agent, cx(agent))} />
      <Arrow id={id} d={down(mcp, skill, cx(mcp))} />
      <Arrow id={id} d={down(agent, evals, cx(evals))} />
      {demo ? <Arrow id={id} d={down(agent, demoBox, cx(demoBox))} /> : null}
      {[api, fixtures, client, tools, mcp, agent, skill, evals, ...(demo ? [demoBox] : [])].map((n) => (
        <Box key={n.title} n={n} />
      ))}
    </Frame>
  );
}

const DIAGRAMS: Record<string, (props: { demo: boolean }) => React.ReactElement> = {
  "ai-job-pipeline": JobPipelineDiagram,
  "sleeper-league-agent": SleeperAgentDiagram,
};

export type DiagramName = "ai-job-pipeline" | "sleeper-league-agent";

/** Legend entries per diagram: only the box styles that diagram uses. */
const LEGEND: Record<DiagramName, Kind[]> = {
  "ai-job-pipeline": ["claude", "code", "external", "stop"],
  "sleeper-league-agent": ["claude", "code", "external"],
};
const LEGEND_LABEL: Record<Kind, string> = {
  claude: "Claude",
  code: "Code",
  external: "Outside data",
  stop: "Stops or flags a build",
};

/** MDX entry point: <Diagram name="sleeper-league-agent" />. Shows a demo only if the project's frontmatter has one. */
export function Diagram({ name }: { name: DiagramName }) {
  const project = getProjects().find((p) => p.slug === name);
  return <DiagramView name={name} demo={Boolean(project?.demo)} />;
}

export function DiagramView({ name, demo = false }: { name: DiagramName; demo?: boolean }) {
  const Svg = DIAGRAMS[name];
  if (!Svg) throw new Error(`Unknown diagram: ${name}`);
  return (
    <figure className="diagram">
      <Svg demo={demo} />
      <figcaption className="legend">
        {LEGEND[name].map((kind) => (
          <span key={kind}>
            <i className={`swatch swatch-${kind}`} aria-hidden="true" /> {LEGEND_LABEL[kind]}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
