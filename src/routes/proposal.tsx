import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/proposal")({ component: ProposalPage });

function ProposalPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Request for review"
        title="Do not deploy this as a platform feature yet"
        lede="This memo asks xAI to review an external design. It is not an approval, a contract, or a claim that Meta-Grok already runs inside Grok."
      />
      <article className="space-y-6">
        <section>
          <h2 className="font-display text-2xl">The ask</h2>
          <p className="mt-2">
            Review whether a future, explicitly authorized version of an agent loop should be
            offered inside Grok. Until that review exists, Meta-Grok remains this application:
            a demonstration that uses the public API and its own database.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">What would have to be true first</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            <li>A named owner inside xAI, distinct from the app that files the request.</li>
            <li>A written scope: which model, which tools, which users, and which data.</li>
            <li>Memory designed as a product decision. This app’s board must not be silently reused as Grok user memory.</li>
            <li>A quota ceiling and a kill switch the feature cannot delete or raise.</li>
            <li>An audit log the feature cannot truncate.</li>
            <li>A public description that does not call an external website “part of Grok” until it is.</li>
          </ol>
        </section>
        <section>
          <h2 className="font-display text-2xl">What this prototype already proves</h2>
          <p className="mt-2">
            A developer can list models, send a capped chat completion, and persist a short note in
            the calling app. A local policy can reject steps that need production admin. Scripture
            search can return an exact public-domain verse through a function-calling tool. That
            package is on <Link to="/integrate" className="underline">Integrate</Link>. It is a
            file an API caller can attach. It is not installed in Grok.
          </p>
        </section>
        <section>
          <h2 className="font-display text-2xl">What it refuses</h2>
          <p className="mt-2">
            It does not register an extension, change serving, write hosted weights, or present
            itself as an official Grok mode. Publishing this site deploys the site only.
          </p>
        </section>
        <section className="border border-line bg-lamp-soft p-4">
          <h2 className="font-display text-2xl">Decision requested</h2>
          <p className="mt-2">
            Accept this packet as a review item, or decline it. Either answer is a real outcome.
            Silence is not deployment. No one reading this page has been told that xAI has agreed.
          </p>
        </section>
      </article>
    </SiteFrame>
  );
}
