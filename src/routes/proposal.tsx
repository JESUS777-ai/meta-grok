import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { buildSpec, chatSpec, grokSurfaces } from "@/lib/grok-surfaces";
import pin from "@/lib/plugin-pin.json";
import publication from "@/lib/publication-status.json";
import { authorizationNeeds, productionIntegrated, stages } from "@/lib/production";
import { submissionState } from "@/lib/submission-state";

export const Route = createFileRoute("/proposal")({ component: ProposalPage });

function Spec({ spec }: { spec: typeof chatSpec | typeof buildSpec }) {
  const blocks = [
    ["Benefit", spec.benefits],
    ["Security", spec.security],
    ["Privacy", spec.privacy],
    ["Measured results", spec.benchmarks],
    ["Requested rollout", spec.rollout],
  ] as const;
  return (
    <section className="mt-6">
      <h2 className="font-display text-2xl">{spec.product}</h2>
      {blocks.map(([label, rows]) => (
        <div key={label} className="mt-3 border border-line bg-surface p-4">
          <p className="font-semibold">{label}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
            {rows.map((row) => (
              <li key={row}>{row}</li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function ProposalPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Engineering proposal"
        title="Neither Chat nor Build is integrated."
        lede="These are separate requests. A Grok Build package is not a Grok.com Chat feature, and neither one is a rollout to every Grok user."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Global rollout verified: {productionIntegrated() ? "yes" : "no"}. Marketplace pull request opened: {pin.marketplaceSubmitted ? "yes" : "no"}.
        Local plugin commit: {pin.commit || "not pinned yet"}.
      </p>
      <ul className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <li className="border border-line bg-surface p-3">
          <p className="text-muted">Repository</p>
          <p className="font-semibold">Local only</p>
          <p className="mt-1 break-all">{publication.publicUrl ?? "No public URL."}</p>
        </li>
        <li className="border border-line bg-surface p-3">
          <p className="text-muted">Marketplace</p>
          <p className="font-semibold">Not submitted</p>
        </li>
        <li className="border border-line bg-surface p-3">
          <p className="text-muted">Grok integration</p>
          <p className="font-semibold">Not integrated</p>
        </li>
        <li className="border border-line bg-surface p-3">
          <p className="text-muted">Global deployment</p>
          <p className="font-semibold">Not deployed</p>
        </li>
      </ul>
      <p className="mt-3 break-all text-sm text-muted">Clean local commit {publication.localCleanCommit}</p>
      <ul className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
        {(
          [
            ["Prepared", submissionState.prepared],
            ["Owner approved", submissionState.ownerApproved],
            ["Submitted", submissionState.submitted],
            ["Accepted", submissionState.accepted],
            ["Deployed", submissionState.deployed],
            ["Globally available", submissionState.globallyAvailable],
          ] as const
        ).map(([label, on]) => (
          <li key={label} className="border border-line bg-surface p-3">
            <p className="text-muted">{label}</p>
            <p className="font-semibold">{on ? "Yes" : "No"}</p>
          </li>
        ))}
      </ul>
      <Spec spec={chatSpec} />
      <Spec spec={buildSpec} />
      <section className="mt-6">
        <h2 className="font-display text-2xl">Interfaces</h2>
        <ul className="mt-3 space-y-3">
          {grokSurfaces.map((surface) => (
            <li key={surface.id} className="border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">{surface.product}. {surface.id}</p>
              <p className="mt-1 text-muted">{surface.grant}</p>
              <p className="mt-1">{surface.interface}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Where this stands</h2>
        <ul className="mt-3 space-y-3">
          {stages.map((stage) => (
            <li key={stage.id} className="border border-line bg-surface p-4">
              <p className="text-sm text-muted">{stage.complete ? "Verified" : "Not verified"}</p>
              <p className="font-semibold">{stage.label}</p>
              <p className="mt-1 text-sm">{stage.evidence}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Formal request</h2>
        <ul className="mt-3 space-y-3">
          {authorizationNeeds.map((need) => (
            <li key={need.id} className="border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">{need.who}</p>
              <p className="mt-1">{need.interface}</p>
              <p className="mt-1 text-muted">Already in hand: {need.have}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-sm">
        The unsent pull-request text is in the plugin package. The local tool remains on <Link to="/integrate" className="underline">Integrate</Link>.
      </p>
    </SiteFrame>
  );
}
