export type StageId = "preview" | "website" | "staging" | "production" | "global";

export type Stage = {
  id: StageId;
  label: string;
  complete: boolean;
  evidence: string;
};

export const stages: Stage[] = [
  {
    id: "preview",
    label: "Meta-Grok preview",
    complete: true,
    evidence: "This application runs here, and its release checks passed for the site itself.",
  },
  {
    id: "website",
    label: "Public Meta-Grok website",
    complete: false,
    evidence: "Grok Build can host this site. That hosting was not verified as a public address, and a public site would still not be Grok.",
  },
  {
    id: "staging",
    label: "Staging deployment",
    complete: false,
    evidence: "No xAI staging host, deploy role, or staging credential was available.",
  },
  {
    id: "production",
    label: "Grok production integration",
    complete: false,
    evidence: "No interface was found that installs a tool into grok.com. The public API serves the key holder only.",
  },
  {
    id: "global",
    label: "Global rollout",
    complete: false,
    evidence: "Not started. Production integration is not verified.",
  },
];

export type AuthorizationNeed = {
  id: string;
  who: string;
  interface: string;
  have: string;
};

export const authorizationNeeds: AuthorizationNeed[] = [
  {
    id: "grok-client",
    who: "xAI product and serving",
    interface: "A grok.com tool or feature flag. None is documented for third parties.",
    have: "A local quote_scripture tool on the public Responses API. One call requested it. That does not install it.",
  },
  {
    id: "memory",
    who: "xAI product",
    interface: "A privacy-controlled memory API for Grok users. None was found.",
    have: "A database table that belongs to this website only.",
  },
  {
    id: "weights",
    who: "xAI training",
    interface: "A hosted weight or fine-tune API. None was found.",
    have: "A local numeric study that does not touch Grok.",
  },
  {
    id: "marketplace",
    who: "A code owner of github.com/xai-org/plugin-marketplace",
    interface: "A pull request that pins a 40-character commit. CI and code-owner review are required.",
    have: "A local plugin package and an unsent pull-request body. No public repository URL, so no marketplace SHA can be pinned. A local commit may be recorded later. A listing would still not be Grok.com Chat.",
  },
];

export function productionIntegrated(rows: Stage[] = stages): boolean {
  const production = rows.find((row) => row.id === "production");
  const global = rows.find((row) => row.id === "global");
  return production?.complete === true && global?.complete === true;
}
