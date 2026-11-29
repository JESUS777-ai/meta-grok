import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import report from "@/lib/bible/verification-report.json";

export const Route = createFileRoute("/sources")({
  component: SourcesPage,
});

type Row = (typeof report.files)[number];

function RowCard({ row }: { row: Row }) {
  return (
    <li className="border border-line bg-surface p-4 text-sm">
      <p className="text-muted">{row.verified ? "Verified against the download" : "Not verified"}</p>
      <p className="font-semibold">{row.language}. {row.title}</p>
      <p className="mt-1">{row.edition}. {row.license || "No license, because no file is stored."}</p>
      <p className="mt-1">{row.publisher}. {row.repository}</p>
      {row.downloadUrl ? <p className="mt-1 break-all">{row.downloadUrl}</p> : null}
      <p className="mt-1">{row.verses} verses. Comparison: {row.compared}.</p>
      {row.sha256 ? <p className="mt-1 break-all">SHA-256 {row.sha256}</p> : null}
      <p className="mt-1">{row.note}</p>
    </li>
  );
}

function SourcesPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Provenance"
        title="A text is verified only when the download matches."
        lede="Hebrew and Greek chapters below were compared with the named files, including spelling and spaces. Aramaic has no file. The English text was checksummed and was not downloaded again, so it is not marked verified."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Checked {report.checkedAt}. Phrase retrieval stays the default. This report did not change it.
      </p>
      {(["greek", "hebrew", "aramaic"] as const).map((name) => (
        <section key={name} className="mt-6">
          <h2 className="font-display text-2xl capitalize">{name}</h2>
          <ul className="mt-3 space-y-3">
            {report.collections[name].map((row) => (
              <RowCard key={row.id} row={row} />
            ))}
          </ul>
        </section>
      ))}
    </SiteFrame>
  );
}
