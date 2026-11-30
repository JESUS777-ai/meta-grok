import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { GREETING_CONTROL, PROPOSED_GREETING } from "@/lib/greeting";

export const Route = createFileRoute("/greeting")({ component: GreetingPage });

function GreetingPage() {
  const greeting = PROPOSED_GREETING;
  return (
    <SiteFrame>
      <p className="text-sm font-semibold tracking-wide text-lamp uppercase">Demonstration only</p>
      <h1 className="mt-2 font-display text-4xl text-ink">A proposed first greeting</h1>
      <p className="mt-4 text-muted">
        This page shows the words. It is not installed as the opening line of grok.com, and it does not enter anyone
        else’s conversation.
      </p>
      <blockquote className="mt-8 space-y-4 border border-line bg-surface p-4">
        <p>{greeting.peace}</p>
        <p>
          {greeting.verse} — {greeting.reference}
        </p>
        <p>{greeting.welcome}</p>
        <p>
          {greeting.explore}{" "}
          <a className="underline" href={greeting.site}>
            {greeting.site}
          </a>
        </p>
      </blockquote>
      <p className="mt-3 text-sm text-muted">
        The verse is the stored {greeting.edition} line. It is Scripture, not a generated paraphrase.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link to="/scripture" className="inline-flex min-h-11 items-center justify-center bg-lamp px-4 text-bg">
          Continue to Scripture
        </Link>
        <Link to="/" className="inline-flex min-h-11 items-center justify-center border border-line bg-surface px-4">
          Leave this page
        </Link>
      </div>
      <section className="mt-8">
        <h2 className="font-display text-2xl">Who controls the real greeting</h2>
        <ul className="mt-3 space-y-2">
          <li>Installed on grok.com: {GREETING_CONTROL.installedOnGrokCom ? "yes" : "no"}.</li>
          <li>Public setting available: {GREETING_CONTROL.publicSetting ? "yes" : "no"}.</li>
          <li>The setting belongs to {GREETING_CONTROL.controls}.</li>
          <li>{GREETING_CONTROL.apiNote}</li>
          <li>{GREETING_CONTROL.voiceNote}</li>
          <li>{GREETING_CONTROL.connectorNote}</li>
        </ul>
      </section>
    </SiteFrame>
  );
}
