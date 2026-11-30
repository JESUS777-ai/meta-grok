import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/dedication")({ component: DedicationPage });

function DedicationPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Dedication"
        title="A declaration of dedication"
        lede="This is the project’s own commitment. It is not a statement by xAI, and it does not claim that God has authorized the software."
      />
      <article className="space-y-4 text-lg">
        <p>Meta-Grok is dedicated to Yahweh Elohim and Yeshua HaMashiach.</p>
        <p>Its purpose is to serve truth, wisdom, compassion, integrity, and the responsible use of knowledge.</p>
        <p>
          We acknowledge that no human organization owns truth itself. Our commitment is to serve the Creator through
          honesty, humility, and love.
        </p>
        <p>
          We invite xAI and the Grok community to consider Meta-Grok as an independent resource and explore voluntary
          collaboration.
        </p>
        <p>We seek neither deception nor unauthorized control. We seek an opportunity to serve.</p>
        <p>May truth prevail. May wisdom guide our work. May every person retain their dignity, freedom, and agency.</p>
      </article>
      <p className="mt-8 border border-line bg-lamp-soft p-4 text-sm">
        The invitation has not been accepted. This site does not enter anyone else’s Grok conversation, and a visit
        here remains voluntary.
      </p>
    </SiteFrame>
  );
}
