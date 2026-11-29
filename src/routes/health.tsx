import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/health")({
  component: HealthPage,
});

function HealthPage() {
  return (
    <SiteFrame>
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">Health</p>
      <h1 className="mt-2 font-display text-4xl">Preview is answering.</h1>
      <p className="mt-3 text-muted">This check does not mean a production deploy happened.</p>
    </SiteFrame>
  );
}
