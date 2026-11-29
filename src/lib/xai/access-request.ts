export type AccessItem = {
  id: string;
  title: string;
  ask: string;
  have: string;
  granted: false;
};

/** Draft request. Nothing here has been sent or granted. */
export const accessRequest = {
  to: "xAI product, serving, and security",
  status: "draft" as const,
  sent: false,
  granted: false,
  date: "2026-11-29",
  items: [
    {
      id: "production-interface",
      title: "Production integration interface",
      ask: "An official way to register a Grok.com Chat tool. None is documented for a third party.",
      have: "The public Responses API accepts a caller-supplied tool for the key holder. One call requested quote_scripture.",
      granted: false,
    },
    {
      id: "service-identity",
      title: "Scoped service identity",
      ask: "A service account limited to the scripture tool, with no admin scope and no ability to grant itself more.",
      have: "This app's server environment holds one API key. That key is not a Grok production identity.",
      granted: false,
    },
    {
      id: "registration",
      title: "Tool and feature registration",
      ask: "A feature flag, default off, owned by xAI, that can expose the tool in Chat and, separately, a reviewed Grok Build listing.",
      have: "A local tool contract and a local plugin commit 89092cc15ccfa1132c08a4cf7f0c187c5ab0a457. No public URL. No listing.",
      granted: false,
    },
    {
      id: "staging",
      title: "Staging environment",
      ask: "An xAI staging host where the tool can be tried without touching production users.",
      have: "This preview. It is not an xAI staging environment.",
      granted: false,
    },
    {
      id: "deploy-rollback",
      title: "Deployment and rollback",
      ask: "A documented deploy step and a kill switch that xAI can use without this application.",
      have: "Local git history. It cannot roll back grok.com.",
      granted: false,
    },
    {
      id: "memory",
      title: "Privacy-controlled memory",
      ask: "Per-person memory that is off until that person turns it on, and that they can view and delete.",
      have: "A board stored for this website. It is not Grok user memory and must not be copied into it.",
      granted: false,
    },
    {
      id: "models",
      title: "Model customization and evaluation",
      ask: "A hosted evaluation or weight interface, if xAI chooses to offer one, separate from serving the tool.",
      have: "A local numeric study. It did not read or write Grok's weights. No hosted fine-tune API was found.",
      granted: false,
    },
    {
      id: "rollout",
      title: "Staged rollout",
      ask: "A path from an xAI-owned staging trial, to an opt-in flag, to a broader default only after review. Chat, Grok Build, and other experiences stay separate decisions.",
      have: "Separate written specifications. No stage after this preview is verified.",
      granted: false,
    },
  ] satisfies AccessItem[],
} as const;

export const accessChannels = [
  {
    name: "Public Responses API",
    reaches: "The key holder's own calls. Not other Grok users.",
  },
  {
    name: "Grok Build marketplace",
    reaches: "A catalog review, after a public commit pin. Not Grok.com Chat.",
  },
  {
    name: "Grok Business and Enterprise",
    reaches: "A customer plan and team connectors. Not a third-party install into consumer Grok.",
  },
] as const;

export function accessGranted(request: { sent: boolean; granted: boolean } = accessRequest): boolean {
  return request.sent === true && request.granted === true;
}
