import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { requestPlatformNote } from "@/lib/platform.functions";
import { NOTE_CAP, reviewPacket, type Decision } from "@/lib/platform";

export const Route = createFileRoute("/orchestra")({ component: OrchestraPage });

function OrchestraPage() {
  const [packet, setPacket] = useState<Decision[] | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [noteMeta, setNoteMeta] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function ask(again: boolean) {
    setBusy(true);
    setError(null);
    try {
      const result = await requestPlatformNote({ data: { again } });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setNote(result.text);
      setNoteMeta(
        result.capped
          ? `Cap reached (${NOTE_CAP}). Showing the stored note. No new call.`
          : result.cached
            ? `Stored note, revision ${result.revision}. No new call.`
            : `New note from grok-4.5, revision ${result.revision} of ${NOTE_CAP}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "The request failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <PageTitle
        kicker="Orchestration"
        title="A review loop with a hard gate"
        lede="Four candidate steps are judged by code in this app. Two pass because they use a measured surface. Two fail because they would require production authority. The platform model is optional and capped."
      />
      <button
        type="button"
        onClick={() => setPacket(reviewPacket())}
        className="inline-flex min-h-11 items-center bg-lamp px-4 text-bg"
      >
        Run the local review
      </button>
      {packet ? (
        <ol className="mt-6 space-y-3">
          {packet.map((step) => (
            <li key={step.id} className="border border-line bg-surface p-4">
              <p className="text-sm font-semibold text-lamp">{step.accept ? "Accepted" : "Rejected"}</p>
              <h2 className="mt-1 font-display text-xl">{step.action}</h2>
              <p className="mt-2 text-sm text-muted">Surface: {step.surface}</p>
              <p className="mt-2">{step.reason}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-muted">Nothing has run yet. The judgment is local and instant.</p>
      )}
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="font-display text-2xl">One note from the platform model</h2>
        <p className="mt-2 text-muted">
          Pressing the button sends a fixed prompt to grok-4.5, at most 180 tokens. The reply is
          saved on this app’s board. After {NOTE_CAP} revisions the stored note is returned instead
          of calling again. This spends the app owner’s quota.
        </p>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={busy}
            onClick={() => ask(false)}
            className="inline-flex min-h-11 items-center justify-center bg-ink px-4 text-bg disabled:opacity-60"
          >
            {busy ? "Working…" : "Load or request the note"}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => ask(true)}
            className="inline-flex min-h-11 items-center justify-center border border-line bg-surface px-4 disabled:opacity-60"
          >
            Request another
          </button>
        </div>
        {noteMeta ? <p className="mt-3 text-sm text-muted">{noteMeta}</p> : null}
        {note ? <blockquote className="mt-3 border-l-4 border-lamp bg-surface p-4">{note}</blockquote> : null}
        {error ? <p className="mt-3 text-lamp">{error}</p> : null}
      </section>
    </SiteFrame>
  );
}
