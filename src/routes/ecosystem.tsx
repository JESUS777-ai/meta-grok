import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { matrix, missionComplete, rolloutParts } from "@/lib/ecosystem";
import { localScriptureContract } from "@/lib/independent-contract";
import { CONNECTOR_STEPS, MCP_REGISTRATION } from "@/lib/xai/mcp-public";
import { integrationSpecs } from "@/lib/integration-specs";

export const Route = createFileRoute("/ecosystem")({ component: EcosystemPage });

const fields = [
  ["Interface", "interface"],
  ["Contract", "contract"],
  ["Permissions", "permissions"],
  ["Infrastructure", "infrastructure"],
  ["Privacy", "privacy"],
  ["Testing", "testing"],
  ["Rollout", "rollout"],
  ["Missing", "missing"],
  ["Built without xAI", "independent"],
] as const;

function EcosystemPage() {
  const rows = matrix();
  const local = localScriptureContract();
  return (
    <SiteFrame>
      <PageTitle
        kicker="Ecosystem"
        title="Not installed in any Grok experience."
        lede="Each specification is separate. The matrix turns operational only when deployment evidence is accepted. A self-filed claim is not evidence. No deploy endpoint was called."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Available to every Grok user: {missionComplete() ? "yes" : "no"}. Local scripture contract ready: {local.ready ? "yes" : "no"}. Connector added at grok.com: {MCP_REGISTRATION.addedAtGrokConnectors ? "yes" : "no"}. Called from Grok: {MCP_REGISTRATION.testedFromGrok ? "yes" : "no"}. Public endpoint: {MCP_REGISTRATION.externalUrl ?? "not reachable"}.
      </p>
      <section className="mt-6 border border-line bg-surface p-4 text-sm">
        <h2 className="font-display text-2xl">Individual connector</h2>
        <ul className="mt-3 space-y-2">
          {CONNECTOR_STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>
      </section>
      <ul className="mt-6 space-y-3">
        {rows.map((row) => {
          const spec = integrationSpecs.find((item) => item.id === row.id);
          return (
            <li key={row.id} className="border border-line bg-surface p-4">
              <p className="text-sm text-muted">{row.operational ? "Operational" : "Not operational"}</p>
              <h2 className="font-display text-2xl">{row.name}</h2>
              {spec ? (
                <dl className="mt-3 space-y-2 text-sm">
                  {fields.map(([label, key]) => (
                    <div key={key}>
                      <dt className="font-semibold">{label}</dt>
                      <dd className="text-muted">{spec[key]}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </li>
          );
        })}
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
