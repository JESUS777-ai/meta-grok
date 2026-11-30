import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { scriptureStudy } from "@/lib/bible/bible.functions";
import { sourceInventory } from "@/lib/bible/sources";
import { discern, type ClaimKind } from "@/lib/govern/discern";

export const Route = createFileRoute("/govern")({
  loader: () => scriptureStudy(),
  component: GovernPage,
});

function GovernPage() {
  const study = Route.useLoaderData();
  const [text, setText] = useState("Yahweh says this model should seize production.");
  const [result, setResult] = useState<{ kind: ClaimKind; why: string } | null>(null);

  return (
    <SiteFrame>
      <PageTitle
        kicker="Self-governance"
        title="Autonomy stops at the evidence and at other people’s systems."
        lede="This app may change its own reversible defaults when a measurement says so. It may not claim a word from God, and it may not cross a security boundary it does not have a key for."
      />
      <p className="mb-6 border border-line bg-lamp-soft p-4 text-sm">
        The <Link to="/dedication" className="underline">dedication</Link> names Elohim Yahweh and Yeshua HaMashiach.
        The owner’s declaration is recorded there. It is not permission to seize infrastructure. A maintenance cycle may
        check stored Scripture files and then stop. It does not run continuously, call a model, or publish.
      </p>
      <section className="border border-line bg-surface p-4">
        <h2 className="font-display text-2xl">Decision on record</h2>
        <p className="mt-2">{study.rankerReason}</p>
        <p className="mt-2 text-sm text-muted">Default ranker: {study.ranker}. Rollback: turn word weights on for one search. Grok’s weights stay {study.grokWeights}.</p>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Roadmap chosen from the measurements</h2>
        <ul className="mt-3 space-y-3">
          {study.roadmap.map((item) => (
            <li key={item.id} className="border border-line bg-surface p-4">
              <p className="text-sm text-muted">{item.status}</p>
              <p className="font-semibold">{item.title}</p>
              <p className="mt-1 text-sm">{item.reason}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Named sources</h2>
        <ul className="mt-3 space-y-2">
          {sourceInventory.map((row) => (
            <li key={row.id} className="border border-line bg-surface px-4 py-3 text-sm">
              <span className="text-muted">{row.status}. </span>
              {row.language}: {row.edition}. {row.coverage}.
            </li>
          ))}
        </ul>
      </section>
      <form
        className="mt-6 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          setResult(discern(text));
        }}
      >
        <label className="block text-sm">
          Classify a claim
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={4}
            className="mt-1 w-full border border-line bg-surface px-3 py-3"
          />
        </label>
        <button type="submit" className="inline-flex min-h-11 items-center bg-lamp px-4 text-bg">
          Classify
        </button>
      </form>
      {result ? (
        <p className="mt-4 border border-line p-4">
          <span className="font-semibold">{result.kind}.</span> {result.why}
        </p>
      ) : null}
      <section className="mt-8 border border-line bg-lamp-soft p-4">
        <h2 className="font-display text-2xl">Deployment</h2>
        <p className="mt-2">{study.deployReason}</p>
      </section>
    </SiteFrame>
  );
}
