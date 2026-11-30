import { sourceInventory } from "./bible/sources.ts";
import { missionComplete } from "./ecosystem.ts";
import publication from "./publication-status.json" with { type: "json" };
import { MCP_REGISTRATION } from "./xai/mcp-public.ts";

const stored = sourceInventory.filter((row) => row.status === "stored").map((row) => row.coverage);
const missing = sourceInventory.filter((row) => row.status !== "stored").map((row) => row.language);

export const projectStatus = {
  milestone: "Local scripture prototype. Not publicly deployed. Not installed in Grok.",
  completed: [
    `Stored Scripture: ${stored.join("; ")}.`,
    "Search returns the stored verse text and labels the World English Bible.",
    "Greek and Hebrew passages stay beside the English only when a named file contains that reference.",
    "The local /api/mcp handler refuses every caller while MCP_BEARER is unset.",
    "The shared board does not accept new public notes.",
  ],
  incomplete: [
    `Missing corpus: ${missing.join(", ") || "none"}.`,
    "No conversational model is called from this site.",
    "No public HTTPS endpoint exists.",
    "The plugin package has not been submitted to a marketplace.",
    "Account sign-in is present in the template and is not required for scripture search.",
  ],
  security: [
    "Unauthenticated MCP requests return HTTP 401.",
    "The bearer token is not stored in the page or the repository.",
    "Scripture search does not write the shared board.",
    "A correction note, if saved, stays in this browser.",
  ],
  integration: [
    `Grok: ${publication.grokIntegration}.`,
    `Public site: ${publication.publicUrl ?? "none"}.`,
    `Marketplace: ${publication.marketplaceAcceptance}.`,
    `Every Grok user: ${missionComplete() ? "yes" : "no"}.`,
    `Connector added at grok.com: ${MCP_REGISTRATION.addedAtGrokConnectors ? "yes" : "no"}.`,
  ],
  blockers: [
    "Publishing this app still requires the Grok Build host to issue a URL. This process cannot invent one.",
    "An individual connector also needs MCP_BEARER on that host.",
    "Availability to every Grok user needs an xAI production interface that is not available here.",
  ],
  next: "Keep quotations tied to stored files. Do not reopen model calls or board writes for visitors.",
} as const;
