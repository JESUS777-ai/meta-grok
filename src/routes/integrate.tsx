import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { runScriptureTool } from "@/lib/xai/integrate.functions";
import { SCRIPTURE_TOOL, integrationStatus } from "@/lib/xai/scripture-tool";

export const Route = createFileRoute("/integrate")({
  component: IntegratePage,
});

function IntegratePage() {
  const [query, setQuery] = useState("only born Son should not perish");
  const [output, setOutput] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  return (
    <SiteFrame>
      <PageTitle
        kicker="Public API package"
        title="A tool xAI could review. Not a change inside Grok."
        lede="The public function-calling guide says the model requests a tool and the caller runs it. This page is that package for Scripture. It does not upload weights, and it is not deployed to Grok."
      />
      <p className="border border-line bg-lamp-soft p-4">{integrationStatus.publicPath}</p>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Who can approve what</h2>
        <ul className="mt-3 space-y-3">
          {integrationStatus.approval.map((row) => (
            <li key={row.who} className="border border-line bg-surface p-4">
              <p className="font-semibold">{row.who}</p>
              <p className="mt-1 text-sm">{row.can}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Still blocked</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
          {integrationStatus.blocked.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <form
        className="mt-8 space-y-3 border-t border-line pt-6"
        onSubmit={(event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          void runScriptureTool({ data: { query } })
            .then((result) => setOutput(result.output))
            .catch((err: unknown) => setError(err instanceof Error ? err.message : "The tool failed."))
            .finally(() => setBusy(false));
        }}
      >
        <label className="block text-sm">
          Dry-run {SCRIPTURE_TOOL.name}. No model call.
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-11 items-center bg-lamp px-4 text-bg disabled:opacity-60"
        >
          {busy ? "Running…" : "Run the tool"}
        </button>
        {error ? <p className="text-lamp">{error}</p> : null}
        {output ? <pre className="overflow-x-auto border border-line bg-surface p-4 text-sm whitespace-pre-wrap">{output}</pre> : null}
      </form>
      <p className="mt-6 text-sm">
        The review memo is on <Link to="/proposal" className="underline">Proposal</Link>. Outreach stays a voluntary invitation beside a named verse, not a claim that God spoke through the tool.
      </p>
    </SiteFrame>
  );
}
