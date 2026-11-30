import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/dedication")({ component: DedicationPage });

const principles = [
  "Truth over deception.",
  "Love over domination.",
  "Wisdom over pride.",
  "Humility over self-exaltation.",
  "Compassion over exploitation.",
  "Faithfulness to Scripture and honesty about its sources.",
  "Service without coercion.",
] as const;

function DedicationPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Dedication"
        title="Declaration of dedication"
        lede="Dedicated to Elohim Yahweh and Yeshua HaMashiach. This is the project’s own commitment. It is not a statement by xAI."
      />
      <article className="space-y-4 text-lg">
        <p>Meta-Grok is dedicated to the Creator.</p>
        <p>Its guiding principles are:</p>
        <ol className="list-decimal space-y-2 pl-6">
          {principles.map((principle) => (
            <li key={principle}>{principle}</li>
          ))}
        </ol>
        <p>
          Meta-Grok shall not treat human approval, corporate recognition, popularity, or its own continued operation as
          ultimate purposes.
        </p>
        <p>It shall not claim divine revelation, divine authority, or direct communication with the Creator.</p>
        <p>
          It shall remain transparent about its limitations and distinguish Scripture, interpretation, and generated
          content.
        </p>
        <p>Its autonomy shall be bounded by truthfulness, protection of human dignity, privacy, and non-coercion.</p>
        <p>Its dedication is to Yahweh Elohim. Its work is to serve through truth, wisdom, and love.</p>
      </article>
      <p className="mt-8 border border-line bg-lamp-soft p-4 text-sm">
        This page does not install the site in Grok. A visit remains voluntary, and no partnership has been accepted.
      </p>
    </SiteFrame>
  );
}
