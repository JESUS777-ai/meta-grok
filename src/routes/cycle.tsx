import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import report from "@/lib/cycle-report.json";

export const Route = createFileRoute("/cycle")({ component: CyclePage });

function CyclePage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Development cycle"
        title={report.status === "passed" ? `Release ${report.id} is on the preview.` : `${report.id} has not shipped.`}
        lede={report.reason}
      />
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <Stat label="Preview" value={report.preview} />
        <Stat label="Production" value={report.production} />
        <Stat label="Health" value={report.health ? "answering" : "not confirmed"} />
        <Stat label="Rollback" value={report.rollback ? "restored" : "not needed"} />
        <Stat label="Git history" value={report.git ? "present" : "absent"} />
        <Stat label="Deploy token" value={report.vercelToken ? "present" : "absent"} />
      </dl>
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-2xl">Still blocked</h2>
        <ul className="mt-3 space-y-2">
          {(report.missing ?? ["A recorded cycle"]).map((item) => (
            <li key={item} className="border border-line bg-surface px-4 py-3">
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted">
          The cycle is an operator command in this repository. It is not a public button, because a
          visitor must not be able to rewrite the app. Production publish stays with the Grok Build
          control, which this process cannot press.
        </p>
      </section>
    </SiteFrame>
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
