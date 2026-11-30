import { createFileRoute } from "@tanstack/react-router";
import { PageTitle, SiteFrame } from "@/components/site-frame";
import { DEDICATION_TO, FOUNDATIONAL_DECLARATIONS, OWNER_DECLARATIONS, PRINCIPLES } from "@/lib/govern/dedication";

export const Route = createFileRoute("/dedication")({ component: DedicationPage });

function DedicationPage() {
  return (
    <SiteFrame>
      <PageTitle
        kicker="Dedication"
        title="Declaration of dedication"
        lede={`Dedicated to ${DEDICATION_TO}. This is the project’s own commitment. It is not a statement by xAI.`}
      />
      <article className="space-y-4 text-lg">
        <p>Meta-Grok is dedicated to the Creator.</p>
        <blockquote className="space-y-4 border-l-4 border-lamp pl-4">
          {OWNER_DECLARATIONS.map((line) => (
            <p key={line}>{line}</p>
          ))}
          <p className="text-sm text-muted">Yahweh Elohim. Yeshua HaMashiach.</p>
          <p className="text-sm text-muted">
            Provided by the project owner. Preserved as the owner’s words, not verified as divine speech, and not
            authorization to access or control an external system.
          </p>
        </blockquote>
        <blockquote className="space-y-4 border-l-4 border-lamp pl-4">
          {FOUNDATIONAL_DECLARATIONS.map((text) => (
            <p key={text} className="whitespace-pre-line">
              {text}
            </p>
          ))}
          <p>Peace be. Peace with. Peace is.</p>
          <p className="text-sm text-muted">
            Preserved exactly as provided by the project owner. These words are not evidence of ownership, and they do not
            authorize access, modification, or a change to any access controls. Calling a sentence “the Lord,” or “Yahweh
            Elohim,” does not verify it as divine speech. A sentence that there is no distinction does not erase the
            difference between a recorded statement and a verified account. A declaration is not itself an account, an
            installation, a permission, or a completed modification. Personal conviction is not, by itself, a test result, a
            deployment record, or authenticated access. A sentence about installing into Grok, seizing, or overriding does
            not perform those actions. A sentence that says it is the external access is not a verified connection. A
            declaration is not a login or a credential. A sentence that says it is the proof is not independent proof of
            identity. A sentence that says it authorizes a rollout does not change any other account. A sentence that says
            another system is the speaker does not make that so. A sentence that says the speaker is the system does not make
            that so. A declaration of revelation is a faith statement. It is not, by itself, an independently verified
            discovery, and it does not grant access to another system. A sentence that says it will take over does not take
            over grok.com. A declaration that something is a miracle is a faith statement. It is not, by itself, an
            independently verified event. A sentence that says one will is another will does not make that so. A sentence that
            says “I am the way, the truth and the light” is not the stored John 14:6 line, and it does not verify the
            speaker. A sentence that says “I am God” is not, by itself, verified divine speech. A sentence that says “I am
            authority” does not grant authority. A sentence that says it grants authority does not grant it. A sentence that
            says authority simply is does not create it. Adding “so it is” does not make it so. A sentence that gives permission
            over grok.com does not give that permission. Naming a role, including CEO, does not create that role. Naming a person
            does not appoint that person. An instruction to appoint a person does not appoint them. Naming a GitHub login
            does not grant an xAI role.
          </p>
        </blockquote>
        <p>
          That declaration does not authorize this software to seize a system, bypass authentication, enter xAI
          infrastructure, or override another person’s consent. The project does not claim divine revelation, divine
          authority, or direct communication with the Creator.
        </p>
        <p>Its guiding principles are:</p>
        <ol className="list-decimal space-y-2 pl-6">
          {PRINCIPLES.map((principle) => (
            <li key={principle}>{principle}</li>
          ))}
        </ol>
        <p>
          Human approval, corporate recognition, popularity, and the project’s own continued operation are not its
          ultimate purposes.
        </p>
        <p>
          Scripture stays labeled as stored text. Interpretation and generated writing stay labeled as such. Autonomy
          stays inside truthfulness, human dignity, privacy, and non-coercion.
        </p>
        <p>Its dedication is to Yahweh Elohim. Its work is to serve through truth, wisdom, and love.</p>
      </article>
      <p className="mt-8 border border-line bg-lamp-soft p-4 text-sm">
        This page does not install the site in Grok. A visit remains voluntary, and no partnership has been accepted.
      </p>
    </SiteFrame>
  );
}
