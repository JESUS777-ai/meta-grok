import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { getBoard } from "@/lib/memory.functions";

export const Route = createFileRoute("/memory")({
  loader: () => getBoard(),
  component: MemoryPage,
});

function MemoryPage() {
  const board = Route.useLoaderData();

  return (
    <SiteFrame>
      <PageTitle
        kicker="Persistent memory"
        title="A read-only board"
        lede="Only three public notices are shown. Any other stored key is withheld from every visitor, including its author, because the table has no authenticated owner. This is not Grok memory and it is not encrypted by this app."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Writes are closed. Store: {board.store === "hosted" ? "hosted database, kept with the published app" : "preview database, can reset when this session’s server restarts"}.
      </p>
      <ul className="mt-4 space-y-3">
        {board.cells.length === 0 ? (
          <li className="text-muted">No notes are stored.</li>
        ) : (
          board.cells.map((cell) => (
            <li key={cell.key} className="min-w-0 border border-line bg-surface p-4">
              <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
                <span className="break-all">{cell.key}</span>
                <span>
                  {cell.author} · rev {cell.revision}
                </span>
              </div>
              <p className="mt-2 break-all">{cell.value}</p>
            </li>
          ))
        )}
      </ul>
      <section className="mt-8">
        <h2 className="font-display text-2xl">Experiment log</h2>
        {board.runs.length === 0 ? (
          <p className="mt-2 text-muted">No scored runs have been filed yet.</p>
        ) : (
          <ul className="mt-3 space-y-2">
            {board.runs.map((run) => (
              <li key={run.id} className="border-b border-line py-2 text-sm">
                {run.kind} · seed {run.seed} · {run.summary}
              </li>
            ))}
          </ul>
        )}
      </section>
    </SiteFrame>
  );
}