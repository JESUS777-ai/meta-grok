import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import published from "@/lib/published-run.json";

export const Route = createFileRoute("/boundary")({ component: BoundaryPage });

function loss(n: number) {
  return n.toFixed(3);
}

function BoundaryPage() {
  const baseline = published.study.steps[0];
  const champion = published.study.champion;
  const before = published.weightDemo.before;
  const after = published.weightDemo.after;

  return (
    <SiteFrame>
      <PageTitle
        kicker="Boundary"
        title="Local weights moved. Hosted weights did not."
        lede="The numbers below come from a 33-to-49 parameter network trained in this project on a noisy XOR task. Seed 29. Holdout is 48 points from the same rule, not a public benchmark. Grok’s weights were not read or written."
      />
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-line text-muted">
            <th className="py-2 font-semibold">Run</th>
            <th className="py-2 font-semibold">Holdout loss</th>
            <th className="py-2 font-semibold">Accuracy</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-line">
            <td className="py-2">Linear baseline</td>
            <td className="py-2">{loss(baseline.valLoss)}</td>
            <td className="py-2">{(baseline.valAcc * 100).toFixed(0)}%</td>
          </tr>
          <tr className="border-b border-line">
            <td className="py-2">Accepted champion, generation {champion.generation}</td>
            <td className="py-2">{loss(champion.valLoss)}</td>
            <td className="py-2">{(champion.valAcc * 100).toFixed(0)}%</td>
          </tr>
          <tr className="border-b border-line">
            <td className="py-2">Fixed net, before training</td>
            <td className="py-2">{loss(before.valLoss)}</td>
            <td className="py-2">{(before.valAcc * 100).toFixed(0)}%</td>
          </tr>
          <tr>
            <td className="py-2">Fixed net, after 80 steps</td>
            <td className="py-2">{loss(after.valLoss)}</td>
            <td className="py-2">{(after.valAcc * 100).toFixed(0)}%</td>
          </tr>
        </tbody>
      </table>
      <p className="mt-4 text-sm text-muted">
        {published.study.acceptedCount} of 6 proposals were accepted. A finite-difference check on
        the gradient disagreed by {published.gradientWorst.toExponential(1)} at worst. The same seed
        reproduces the same weights. That is the entire weight pipeline.
      </p>
      <section className="mt-8 border border-line bg-surface p-4">
        <h2 className="font-display text-2xl">Three different authorities</h2>
        <ul className="mt-3 space-y-2">
          <li>This application can edit its own pages, store its own cells, and train the tiny net.</li>
          <li>The public xAI API can answer a capped prompt. It cannot install this site into Grok.</li>
          <li>Production serving, hosted weights, and grok.com features were not changed, because no such permission exists here.</li>
        </ul>
      </section>
    </SiteFrame>
  );
}
