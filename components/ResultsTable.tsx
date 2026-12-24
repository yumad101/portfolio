import { columnLabel, formatValue, loadResults, type Results } from "@/lib/results";

/** MDX entry point: <ResultsTable source="data/job-pipeline-stats.json" />. Reads the file at build time. */
export function ResultsTable({ source }: { source: string }) {
  return <ResultsView results={loadResults(source)} />;
}

function Source({ results }: { results: Results }) {
  const copied = "copiedFrom" in results && results.copiedFrom ? `, copied from ${results.copiedFrom}` : "";
  return (
    <p className="results-source">
      Source: <code>content/{results.source}</code>
      {copied}
    </p>
  );
}

export function ResultsView({ results }: { results: Results }) {
  if (results.kind === "pending") {
    return (
      <div className="results results-pending">
        <p className="results-pending-title">Evals pending</p>
        <p>
          This table fills in from the eval run once it is committed.
          {/* Show the data file's status only when it says more than "evals pending". */}
          {results.status.trim().toLowerCase() === "evals pending" ? null : ` Current status: ${results.status}.`}
        </p>
        <Source results={results} />
      </div>
    );
  }

  if (results.kind === "pipeline") {
    return (
      <figure className="results results-kv">
        <table>
          <caption className="sr-only">Job pipeline totals</caption>
          <tbody>
            {results.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                <td className={typeof r.value === "number" ? "num" : undefined}>{formatValue(r.value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <figcaption>
          <Source results={results} />
        </figcaption>
      </figure>
    );
  }

  return (
    <figure className="results">
      <div className="table-scroll" role="region" aria-label="Eval results by model" tabIndex={0}>
        <table>
          <caption className="sr-only">Eval results by model</caption>
          <thead>
            <tr>
              <th scope="col">Model</th>
              {results.columns.map((c) => (
                <th scope="col" key={c} className="num">
                  {columnLabel(c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {results.rows.map((r) => (
              <tr key={r.model}>
                <th scope="row">{r.model}</th>
                {results.columns.map((c) => {
                  const v = r.values[c];
                  return (
                    <td key={c} className={typeof v === "number" ? "num" : undefined}>
                      {v === undefined || v === null ? <>
                          <span aria-hidden="true">–</span>
                          <span className="sr-only">no value</span>
                        </> : formatValue(v)}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        <Source results={results} />
      </figcaption>
    </figure>
  );
}
