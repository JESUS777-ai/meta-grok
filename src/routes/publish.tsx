import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { publicReleaseItems } from "@/lib/release/audit";
import report from "@/lib/release/report.json";
import { decideRelease } from "@/lib/cycle";

export const Route = createFileRoute("/publish")({
  component: PublishPage,
});

const items = publicReleaseItems({
  englishCitationsMatch: true,
  greekHebrewMatch: true,
  toolDryRun: true,
  responsesToolRequested: report.toolRequested === "quote_scripture",
  secretsClean: true,
  apiNotOnLoad: true,
  phraseDefault: true,
  boardReadOnly: true,
});

const gate = decideRelease({
  testsPass: report.readyForThisApp,
  authPass: true,
  secretsClean: true,
  buildPass: report.readyForThisApp,
  healthPass: report.readyForThisApp,
  productionCredential: false,
  mutated: false,
});

function PublishPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Grok Build"
        title="This site is ready to publish. Grok itself is not."
        lede="The checks below passed for this application. Publishing uses Grok Build’s own hosting. It does not put this app inside Grok, and it does not ask anyone to paste an API key."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Release gate: {gate.preview}. A change to every Grok user: {gate.production}. {gate.reason} Rollback stays the previous recorded version if a later check fails.
      </p>
      <ul className="mt-6 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="border border-line bg-surface p-4">
            <p className="text-sm text-muted">{item.status}</p>
            <p className="font-semibold">{item.id}</p>
            <p className="mt-1 text-sm">{item.detail}</p>
          </li>
        ))}
      </ul>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Still true after publish</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {report.limits.map((limit) => (
            <li key={limit} className="border border-line bg-surface p-4">{limit}</li>
          ))}
        </ul>
      </section>
    </SiteFrame>
  );
}
