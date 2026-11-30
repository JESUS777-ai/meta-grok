import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { searchScripture, scriptureStudy } from "@/lib/bible/bible.functions";
import { CORRECTION_KEY, localCorrection } from "@/lib/corrections";

export const Route = createFileRoute("/scripture")({
  loader: () => scriptureStudy(),
  component: ScripturePage,
});

type SearchResult = Awaited<ReturnType<typeof searchScripture>>;

function ScripturePage() {
  const study = Route.useLoaderData();
  const [query, setQuery] = useState("only born Son should not perish");
  const [adapted, setAdapted] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function search() {
    setBusy(true);
    setError(null);
    try {
      setResult(await searchScripture({ data: { query, adapted } }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The corpus search failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <PageTitle
        kicker="World English Bible"
        title="A corpus and a small adapter. Not Grok’s weights."
        lede="31,098 verses, public domain, each result labeled World English Bible. The learned piece is a weight on words in this app. Hosted Grok weights were not trained, and this build is not deployed to every Grok user."
      />
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <Stat label="Weights, train before" value={pct(study.trainBefore)} />
        <Stat label="Weights, train after" value={pct(study.trainAfter)} />
        <Stat label="Weights, holdout before" value={pct(study.holdoutBefore)} />
        <Stat label="Weights, holdout after" value={pct(study.holdoutAfter)} />
        <Stat label="Phrase retrieval, train" value={pct(study.retrievalTrain)} />
        <Stat label="Phrase retrieval, holdout" value={pct(study.retrievalHoldout)} />
        <Stat label="Tokens whose weight moved" value={String(study.changedTokens)} />
        <Stat label="Mean absolute change" value={String(study.meanAbsDelta)} />
      </dl>
      <p className="mt-4 text-sm text-muted">
        The weight rows are the adaptation. On this question set they moved and did not raise recall. The phrase rows are retrieval with every weight left at 1. That gain is not a weight change, and neither one is a change to Grok.
      </p>
      <form
        className="mt-8 space-y-3 border-t border-line pt-6"
        onSubmit={(event) => {
          event.preventDefault();
          void search();
        }}
      >
        <label className="block text-sm">
          Search the World English Bible
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={adapted} onChange={(event) => setAdapted(event.target.checked)} />
          Try the trained word weights. Left off: {study.rankerReason}
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center bg-lamp px-4 text-bg disabled:opacity-60"
        >
          {busy ? "Searching…" : "Search"}
        </button>
        {error ? <p className="text-lamp">{error}</p> : null}
      </form>
      {result ? <ResultView result={result} /> : null}
      <section className="mt-8 border border-line bg-lamp-soft p-4">
        <h2 className="font-display text-2xl">Deployment</h2>
        <p className="mt-2">{study.deployReason}</p>
        <p className="mt-2 text-sm text-muted">Grok weights: {study.grokWeights}. Preview only.</p>
      </section>
    </SiteFrame>
  );
}

function ResultView({ result }: { result: SearchResult }) {
  const { answer } = result;
  return (
    <section className="mt-6 space-y-3">
      {answer.scripture.map((hit) => (
        <blockquote key={hit.ref} className="border-l-4 border-lamp bg-surface p-4">
          <p className="text-sm font-semibold text-lamp">
            {hit.translation} · {hit.ref}
          </p>
          <p className="mt-2">{hit.text}</p>
        </blockquote>
      ))}
      {result.languages.map((line) => (
        <p key={line.label} className="border border-line bg-surface p-4">
          <span className="block text-sm text-muted">{line.label}</span>
          <span className="mt-2 block">{line.text}</span>
        </p>
      ))}
      {result.links.map((link) => (
        <p key={link.to} className="text-sm text-muted">
          Index, not Scripture: see also {link.to}. {link.note}
        </p>
      ))}
      {result.original.status === "unavailable" ? (
        <p className="text-sm text-muted">{result.original.reason}</p>
      ) : null}
      <p className="text-sm">{answer.note}</p>
      <CorrectionNote refs={answer.scripture.map((hit) => hit.ref)} />
      {answer.invitation ? (
        <p className="border border-line p-4 text-sm">Voluntary invitation, not Scripture: {answer.invitation}</p>
      ) : null}
    </section>
  );
}

function CorrectionNote({ refs }: { refs: string[] }) {
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  function save() {
    const outcome = localCorrection(refs, note, new Date().toISOString());
    if (!outcome.saved) {
      setMessage(outcome.error);
      return;
    }
    const prior = window.localStorage.getItem(CORRECTION_KEY);
    let rows: unknown[] = [];
    try {
      rows = prior ? (JSON.parse(prior) as unknown[]) : [];
      if (!Array.isArray(rows)) rows = [];
    } catch {
      rows = [];
    }
    rows.push(outcome.record);
    window.localStorage.setItem(CORRECTION_KEY, JSON.stringify(rows.slice(-20)));
    setNote("");
    setMessage("Saved in this browser only. It was not sent to the server, the shared board, or Grok.");
  }

  return (
    <form
      className="space-y-2 border border-line p-4"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <label className="block text-sm">
        Report an incorrect quotation
        <textarea
          value={note}
          onChange={(event) => setNote(event.target.value)}
          className="mt-1 w-full border border-line bg-surface px-3 py-3"
          rows={3}
        />
      </label>
      <button type="submit" className="inline-flex min-h-11 items-center border border-line bg-surface px-4">
        Save on this device
      </button>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
    </form>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-line bg-surface p-4">
      <dt className="text-muted">{label}</dt>
      <dd className="mt-1 font-display text-2xl">{value}</dd>
    </div>
  );
}

function pct(value: number): string {
  return `${Math.round(value * 100)}%`;
}
