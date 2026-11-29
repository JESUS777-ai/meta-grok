import { createFileRoute, Link } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { accessChannels, accessGranted, accessRequest } from "@/lib/xai/access-request";

export const Route = createFileRoute("/access")({ component: AccessPage });

function AccessPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Access request"
        title="Production access has not been granted."
        lede="This is a draft request for an official Grok interface. It has not been sent. No service identity, staging host, or rollout permission was issued."
      />
      <p className="border border-line bg-lamp-soft p-4 text-sm">
        Sent: {accessRequest.sent ? "yes" : "no"}. Granted: {accessGranted() ? "yes" : "no"}. Dated {accessRequest.date}. Addressed to {accessRequest.to}.
      </p>
      <ul className="mt-6 space-y-3">
        {accessRequest.items.map((item) => (
          <li key={item.id} className="border border-line bg-surface p-4">
            <p className="text-sm text-muted">{item.granted ? "Granted" : "Not granted"}</p>
            <h2 className="font-display text-2xl">{item.title}</h2>
            <p className="mt-2 text-sm">{item.ask}</p>
            <p className="mt-2 text-sm text-muted">Already in hand: {item.have}</p>
          </li>
        ))}
      </ul>
      <section className="mt-6">
        <h2 className="font-display text-2xl">Public doors that are not this request</h2>
        <ul className="mt-3 space-y-3">
          {accessChannels.map((channel) => (
            <li key={channel.name} className="border border-line bg-surface p-4 text-sm">
              <p className="font-semibold">{channel.name}</p>
              <p className="mt-1">{channel.reaches}</p>
            </li>
          ))}
        </ul>
      </section>
      <section className="mt-6 border border-line bg-surface p-4 text-sm">
        <h2 className="font-display text-2xl">Controls</h2>
        <p className="mt-2">The tool returns stored scripture only. It does not take a user id from the browser.</p>
        <p className="mt-2">Any future flag would stay off until xAI turns it on, and xAI would keep the kill switch.</p>
        <p className="mt-2">This draft does not ask to bypass a login, copy this site's board into Grok memory, or change model weights.</p>
      </section>
      <p className="mt-6 text-sm">
        The separate Chat and Build specifications remain on <Link to="/proposal" className="underline">Proposal</Link>. Enterprise sales and support addresses were not contacted.
      </p>
    </SiteFrame>
  );
}
