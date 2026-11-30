import type { ExperienceId } from "./ecosystem.ts";

export type IntegrationSpec = {
  id: ExperienceId;
  interface: string;
  contract: string;
  permissions: string;
  infrastructure: string;
  privacy: string;
  testing: string;
  rollout: string;
  missing: string;
  independent: string;
};

export const integrationSpecs: IntegrationSpec[] = [
  {
    id: "chat",
    interface: "A grok.com Chat tool registered by xAI product and serving.",
    contract: "quote_scripture takes one query string and returns stored World English Bible verses, or a refusal. It never invents a verse.",
    permissions: "xAI serving owns the flag. This application gets no admin scope.",
    infrastructure: "xAI Chat serving and a kill switch. This preview is not that host.",
    privacy: "No Grok memory unless the person opts in and can view and delete it. This site's board is not copied.",
    testing: "On xAI staging, compare returned text with the stored verse and confirm the flag-off population does not see the tool.",
    rollout: "Default off, then an opt-in, then a wider default only after xAI review.",
    missing: "The flag, a staging host, a service identity, and a rollback control.",
    independent: "The local tool contract is implemented, including a local /api/mcp handler. It was not added at grok.com/connectors.",
  },
  {
    id: "build",
    interface: "A marketplace entry with an https git URL and a 40-character commit SHA.",
    contract: "The scripture skill quotes stored text and forbids claiming a grok.com feature or a message from God.",
    permissions: "A marketplace code owner must approve. The manifest sets grokComInstall to false.",
    infrastructure: "A public git repository and the marketplace CI. Neither publish step has been run.",
    privacy: "The skill stores no profile and asks for no credential.",
    testing: "generate-plugin-index.py and validate-catalog.py. A local copy passed. The official catalog was not edited.",
    rollout: "A pull request, then code-owner review. A listing would still not be Chat or every Grok user.",
    missing: "Owner approval, a GitHub login, a public URL, and the pull request.",
    independent: "The plugin directory is built. It was not pushed.",
  },
  {
    id: "mobile",
    interface: "An xAI release of the Grok iOS and Android applications. No third-party install API was found.",
    contract: "The same quote_scripture result, if xAI chooses to ship that tool in the apps.",
    permissions: "The app release belongs to xAI. This project cannot ship a binary into the Grok app.",
    infrastructure: "xAI's mobile release pipeline.",
    privacy: "Same per-person rule as Chat. A phone browser opening this site is not the Grok app.",
    testing: "xAI would run the official app against staging. There is no Grok app binary here.",
    rollout: "An xAI app release, separate from the website.",
    missing: "A mobile install interface and a staging build of the Grok app.",
    independent: "Nothing mobile can be installed from here. The tool function is client-agnostic only.",
  },
  {
    id: "web",
    interface: "A change to the grok.com web application.",
    contract: "The same scripture tool, rendered by grok.com, not by this site.",
    permissions: "xAI web serving. Publishing this site does not grant that.",
    infrastructure: "grok.com. This process does not deploy to it.",
    privacy: "grok.com account memory stays under xAI's product rules. This board stays here.",
    testing: "Load grok.com and confirm the tool is absent for a normal account. That check was not available from here, and the absence is not treated as a deploy attempt.",
    rollout: "The same flag as Chat, on the website shell.",
    missing: "Write access to grok.com.",
    independent: "This website can keep its own scripture page. That page is not grok.com.",
  },
  {
    id: "api",
    interface: "POST https://api.x.ai/v1/responses, today only for the caller who supplies the tool.",
    contract: "The Responses tool schema: one required query string, no extra properties.",
    permissions: "The caller's own API key. It does not enroll other customers.",
    infrastructure: "api.x.ai, billed to that key. Not a platform-wide tool registry.",
    privacy: "The tool argument is the query. It does not take a user id from the browser.",
    testing: "One earlier call returned HTTP 200 and requested quote_scripture. It is not repeated here.",
    rollout: "Each caller attaches the tool. There is no default for every API customer.",
    missing: "A serving change that installs the tool for callers who did not attach it.",
    independent: "The schema and the local executor are implemented for the key holder.",
  },
  {
    id: "future",
    interface: "Whatever contract xAI publishes later. A reserved name is not an interface.",
    contract: "None, until that publication names the methods and the refusal rules.",
    permissions: "None granted in advance.",
    infrastructure: "None reserved.",
    privacy: "No future experience inherits this site's board.",
    testing: "No probe. An unknown name fails closed.",
    rollout: "Not started.",
    missing: "The published contract.",
    independent: "The adapter refuses unknown names. That refusal is implemented.",
  },
];
