import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { authorizationNeeds, productionIntegrated, stages } from "@/lib/production";

export const Route = createFileRoute("/proposal")({ component: ProposalPage });

function ProposalPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Authorization request"
        title="Production integration is not complete."
        lede="The mission is a verified change inside Grok for every user. This page is the request for the missing authority. It is not that change."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Global rollout verified: {productionIntegrated() ? "yes" : "no"}.
      </p>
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
        <h2 className="font-display text-2xl">What xAI would have to grant</h2>
        <ul className="mt-3 space-y-3">
          {authorizationNeeds.map((need) => (
            <li key={need.id} className="border border-line bg-surface p-4">
              <p className="font-semibold">{need.who}</p>
              <p className="mt-1 text-sm">{need.interface}</p>
              <p className="mt-1 text-sm text-muted">Already in hand: {need.have}</p>
            </li>
          ))}
        </ul>
      </section>
      <p className="mt-6 text-sm">
        The draft Grok Build plugin is in this project. It was not submitted. Scripture tools that already run locally are on <Link to="/integrate" className="underline">Integrate</Link>.
      </p>
    </SiteFrame>
  );
}
