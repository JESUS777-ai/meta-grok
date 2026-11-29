import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { surfaces } from "@/lib/platform";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const available = surfaces.filter((surface) => surface.status === "available").length;
  const absent = surfaces.filter((surface) => surface.status === "absent").length;

  return (
    <SiteFrame>
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">Reference implementation</p>
      <h1 className="mt-2 font-display text-4xl text-ink">A successor loop around Grok, not a second Grok.</h1>
      <p className="mt-4 text-lg text-muted">
        The hosted model stays the reasoner. This app adds a memory board, a tool loop, and a checker
        the model does not grade. Production Grok is unchanged until xAI ships a change of its own.
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-3">
        <div className="border border-line bg-surface p-4">
          <dt className="text-sm text-muted">Live surfaces</dt>
          <dd className="font-display text-3xl">{available}</dd>
        </div>
        <div className="border border-line bg-surface p-4">
          <dt className="text-sm text-muted">Not available</dt>
          <dd className="font-display text-3xl">{absent}</dd>
        </div>
      </dl>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/migrate"
          className="inline-flex min-h-11 items-center justify-center bg-lamp px-4 text-bg"
        >
          See the migration plan
        </Link>
        <Link
          to="/proposal"
          className="inline-flex min-h-11 items-center justify-center border border-line bg-surface px-4"
        >
          Read the request
        </Link>
      </div>
      <section className="mt-10 border-t border-line pt-6">
        <h2 className="font-display text-2xl">What a reviewer can run</h2>
        <ul className="mt-3 space-y-2 text-ink">
          <li>A local four-step review that accepts or rejects integration ideas with a stated reason.</li>
          <li>One short, cached note from grok-4.5 through the public chat API, only if you press the button.</li>
          <li>A shared board stored by this app, labeled as this app’s memory, not Grok’s.</li>
          <li>A local weight study that never leaves the browser’s arithmetic.</li>
        </ul>
      </section>
    </SiteFrame>
  );
}
