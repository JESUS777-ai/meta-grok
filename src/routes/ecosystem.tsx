import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { experiences, missionComplete, rolloutParts } from "@/lib/ecosystem";

export const Route = createFileRoute("/ecosystem")({ component: EcosystemPage });

function EcosystemPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Ecosystem"
        title="Not installed in any Grok experience."
        lede="The mission is availability to every Grok user. A website, an API key, and an unsent plugin do not do that. Nothing below is verified as a native install."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Available to every Grok user: {missionComplete() ? "yes" : "no"}.
      </p>
      <ul className="mt-6 space-y-3">
        {experiences.map((row) => (
          <li key={row.id} className="border border-line bg-surface p-4">
            <p className="text-sm text-muted">{row.nativeInstall ? "Installed" : "Not installed"}</p>
            <h2 className="font-display text-2xl">{row.name}</h2>
            <p className="mt-2 text-sm">{row.required}</p>
            <p className="mt-2 text-sm text-muted">Already in hand: {row.have}</p>
          </li>
        ))}
      </ul>
      <section className="mt-8">
        <h2 className="font-display text-2xl">Rollout parts</h2>
        <ul className="mt-3 space-y-3">
          {rolloutParts.map((part) => (
            <li key={part.id} className="border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">{part.name}</p>
              <p className="mt-1 text-muted">{part.state === "local-only" ? "Local only" : "Not provisioned"}</p>
              <p className="mt-1">{part.note}</p>
            </li>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}
