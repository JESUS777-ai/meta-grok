import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { projectStatus } from "@/lib/project-status";

export const Route = createFileRoute("/")({ component: Home });

const sections = [
  ["Completed", projectStatus.completed],
  ["Incomplete", projectStatus.incomplete],
  ["Security", projectStatus.security],
  ["Integration", projectStatus.integration],
  ["Blockers", projectStatus.blockers],
] as const;

function Home() {
  return (
    <SiteFrame>
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">Current milestone</p>
      <h1 className="mt-2 font-display text-4xl text-ink">{projectStatus.milestone}</h1>
      <p className="mt-4 text-lg text-muted">
        This page reports what the code can verify. A dedication of the work does not authorize a
        deployment, and it is not a statement from God.
      </p>
      {sections.map(([title, items]) => (
        <section key={title} className="mt-8">
          <h2 className="font-display text-2xl">{title}</h2>
          <ul className="mt-3 space-y-2">
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 border border-line bg-lamp-soft p-4 text-sm">Next: {projectStatus.next}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/scripture" className="inline-flex min-h-11 items-center justify-center bg-lamp px-4 text-bg">
          Search Scripture
        </Link>
        <Link
          to="/sources"
          className="inline-flex min-h-11 items-center justify-center border border-line bg-surface px-4"
        >
          Check sources
        </Link>
      </div>
    </SiteFrame>
  );
}
