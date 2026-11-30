import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { listModels } from "@/lib/platform.functions";
import { OBSERVED_AT, OBSERVED_MODEL_IDS, surfaces, type SurfaceStatus } from "@/lib/platform";

export const Route = createFileRoute("/surfaces")({ component: SurfacesPage });

const STATUS_LABEL: Record<SurfaceStatus, string> = {
  available: "Called",
  listed: "Documented",
  "app-only": "This app",
  absent: "Not found",
};

function SurfacesPage() {
  const [live, setLive] = useState<string[] | null>(null);
  const [when, setWhen] = useState(OBSERVED_AT);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ids = live ?? [...OBSERVED_MODEL_IDS];

  async function refresh() {
    setBusy(true);
    setError(null);
    try {
      const result = await listModels();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setLive(result.ids);
      setWhen(result.observedAt);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The model list could not be refreshed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <PageTitle
        kicker="Integration points"
        title="What a developer can actually call"
        lede="Each row is a surface this prototype could find. “Called” means this session hit it. “Documented” means the public API describes it and the model list names it. Nothing here is a grok.com install path."
      />
      <ul className="space-y-3">
        {surfaces.map((surface) => (
          <li key={surface.id} className="border border-line bg-surface p-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-xl">{surface.name}</h2>
              <span className="text-sm font-semibold text-lamp">{STATUS_LABEL[surface.status]}</span>
            </div>
            <p className="mt-1 text-sm text-muted">{surface.endpoint}</p>
            <p className="mt-2">{surface.detail}</p>
          </li>
        ))}
      </ul>
      <section className="mt-8 border-t border-line pt-6">
        <h2 className="font-display text-2xl">Model ids on this key</h2>
        <p className="mt-2 text-sm text-muted">Recorded snapshot {when}. Refresh does not call the API.</p>
        <ul className="mt-3 space-y-1 text-sm">
          {ids.map((id) => (
            <li key={id} className="border-b border-line py-1">
              {id}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={refresh}
          disabled={busy}
          className="mt-4 inline-flex min-h-11 items-center bg-ink px-4 text-bg disabled:opacity-60"
        >
          {busy ? "Refreshing…" : "Refresh model list"}
        </button>
        {error ? <p className="mt-3 text-lamp">{error}</p> : null}
      </section>
    </SiteFrame>
  );
}
