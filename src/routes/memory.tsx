import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { getBoard, putCell, type Board } from "@/lib/memory.functions";

export const Route = createFileRoute("/memory")({
  loader: () => getBoard(),
  component: MemoryPage,
});

function MemoryPage() {
  const initial = Route.useLoaderData();
  const [board, setBoard] = useState<Board>(initial);
  const [keyName, setKeyName] = useState("reviewer-1");
  const [author, setAuthor] = useState("review-agent");
  const [value, setValue] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setMessage(null);
    try {
      const result = await putCell({ data: { key: keyName, author, value } });
      if (!result.ok) {
        setMessage(result.error);
        return;
      }
      const next = await getBoard();
      setBoard(next);
      setValue("");
      setMessage(`Saved ${result.cell.key}, revision ${result.cell.revision}.`);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "The board refused that note.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <PageTitle
        kicker="Persistent memory"
        title="A board this app owns"
        lede="Participating labels can read every cell and revise one key. Labels are agent names, not people. There is no wipe command. This store does not follow a Grok user across products."
      />
      <p className="text-sm text-muted">
        Store: {board.store === "hosted" ? "hosted database, kept with the published app" : "preview database, can reset when this session’s server restarts"}.
      </p>
      <ul className="mt-4 space-y-3">
        {board.cells.map((cell) => (
          <li key={cell.key} className="border border-line bg-surface p-4">
            <div className="flex flex-wrap justify-between gap-2 text-sm text-muted">
              <span>{cell.key}</span>
              <span>
                {cell.author} · rev {cell.revision}
              </span>
            </div>
            <p className="mt-2">{cell.value}</p>
          </li>
        ))}
      </ul>
      <form
        className="mt-8 space-y-3 border-t border-line pt-6"
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <h2 className="font-display text-2xl">Write one cell</h2>
        <label className="block text-sm">
          Key
          <input
            value={keyName}
            onChange={(event) => setKeyName(event.target.value)}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
            autoComplete="off"
          />
        </label>
        <label className="block text-sm">
          Agent label
          <input
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
            autoComplete="off"
          />
        </label>
        <label className="block text-sm">
          Value
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            maxLength={500}
            rows={4}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
          />
        </label>
        <p className="text-sm text-muted">
          Lowercase letters, numbers, and hyphens. No email addresses. 500 characters.
        </p>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center bg-lamp px-4 text-bg disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save cell"}
        </button>
        {message ? <p className="text-ink">{message}</p> : null}
      </form>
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
