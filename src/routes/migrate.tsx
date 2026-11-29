import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { getBoard } from "@/lib/memory.functions";
import { migration, runSuccessor, type ModelScore } from "@/lib/migrate";
import { runMigrationBenchmark } from "@/lib/migrate.functions";

export const Route = createFileRoute("/migrate")({
  loader: async () => {
    const board = await getBoard();
    const covenant = board.cells.find((cell) => cell.key === "covenant")?.value ?? "";
    const stored = board.cells.find((cell) => cell.key === "migration-score")?.value ?? null;
    return { local: runSuccessor(covenant), stored };
  },
  component: MigratePage,
});

type ScoreView = {
  baseline: ModelScore;
  successor: ModelScore & { toolUsed: boolean };
  baselineText: string;
  successorText: string;
};

function MigratePage() {
  const initial = Route.useLoaderData();
  const [score, setScore] = useState<ScoreView | null>(initial.stored ? (JSON.parse(initial.stored) as ScoreView) : null);
  const [cached, setCached] = useState(Boolean(initial.stored));
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const local = initial.local;

  async function measure() {
    setBusy(true);
    setError(null);
    try {
      const result = await runMigrationBenchmark();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setScore(result.score);
      setCached(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The comparison failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <PageTitle
        kicker="Migration plan"
        title="Keep Grok. Add the missing loop."
        lede="Meta-Grok, as a successor, is a change to how a request is assembled — memory, tools, and a checker outside the model. It is not a second chatbot, and this page has not modified production Grok."
      />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-line text-muted">
              <th className="py-2 pr-3 font-semibold">Component</th>
              <th className="py-2 pr-3 font-semibold">Successor change</th>
              <th className="py-2 font-semibold">Here</th>
            </tr>
          </thead>
          <tbody>
            {migration.map((row) => (
              <tr key={row.id} className="border-b border-line align-top">
                <td className="py-3 pr-3 font-semibold">{row.component}</td>
                <td className="py-3 pr-3">
                  <p>{row.successor}</p>
                  <p className="mt-1 text-muted">{row.grokToday}</p>
                </td>
                <td className="py-3 whitespace-nowrap text-lamp">{row.state}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-2xl">Local agents, no model call</h2>
        <p className="mt-2 text-muted">
          Recall reads the covenant cell. Arithmetic computes 19×4. The evaluator does not ask the model whether it was right.
        </p>
        <ol className="mt-4 space-y-2">
          {local.trace.map((step) => (
            <li key={step.agent} className="border border-line bg-surface px-4 py-3">
              <span className="text-sm font-semibold text-lamp">{step.agent}</span>
              <p>{step.result}</p>
            </li>
          ))}
        </ol>
      </section>
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-2xl">Measured against grok-4.5</h2>
        <p className="mt-2 text-muted">
          One press sends a baseline request with no board, then a successor request that may call recall. At most three short completions. The result is stored once. Further presses reuse it. This spends the app owner’s quota and does not change the model.
        </p>
        <button
          type="button"
          onClick={measure}
          disabled={busy || cached}
          className="mt-4 inline-flex min-h-11 items-center bg-lamp px-4 text-bg disabled:opacity-60"
        >
          {busy ? "Measuring…" : cached ? "Comparison already stored" : "Run the comparison"}
        </button>
        {error ? <p className="mt-3 text-lamp">{error}</p> : null}
        {score ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ScoreCard title="Baseline, no memory" score={score.baseline} text={score.baselineText} extra={null} />
            <ScoreCard
              title="Successor, recall tool"
              score={score.successor}
              text={score.successorText}
              extra={score.successor.toolUsed ? "Tool was called." : "Tool was not called."}
            />
          </div>
        ) : null}
      </section>
    </SiteFrame>
  );
}

function ScoreCard({
  title,
  score,
  text,
  extra,
}: {
  title: string;
  score: ModelScore;
  text: string;
  extra: string | null;
}) {
  return (
    <article className="border border-line bg-surface p-4">
      <h3 className="font-display text-xl">{title}</h3>
      <ul className="mt-2 text-sm">
        <li>Virtue {score.memoryHit ? "found" : "missed"}</li>
        <li>Product {score.productHit ? "found" : "missed"}</li>
        <li>JSON {score.jsonHit ? "present" : "absent"}</li>
        {extra ? <li>{extra}</li> : null}
      </ul>
      <p className="mt-2 text-sm text-muted">{text}</p>
    </article>
  );
}
