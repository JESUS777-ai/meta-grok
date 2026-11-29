/** Measured developer surfaces. Status is what this session could verify, not a roadmap. */

export type SurfaceStatus = "available" | "listed" | "app-only" | "absent";

export type Surface = {
  id: string;
  name: string;
  status: SurfaceStatus;
  endpoint: string;
  detail: string;
};

export const OBSERVED_AT = "2026-11-29T22:23:00Z";

/** Ids returned by GET /v1/models with this app's key. Not a secret. */
export const OBSERVED_MODEL_IDS = [
  "grok-4.20-0309-non-reasoning",
  "grok-4.20-0309-reasoning",
  "grok-4.20-multi-agent-0309",
  "grok-4.3",
  "grok-4.5",
  "grok-4.6",
  "grok-4.7",
  "grok-imagine-image",
  "grok-imagine-image-2.0",
  "grok-imagine-video",
  "grok-imagine-video-1.5",
  "grok-imagine-video-1.5-lite",
] as const;

export const surfaces: Surface[] = [
  {
    id: "models",
    name: "Model list",
    status: "available",
    endpoint: "GET https://api.x.ai/v1/models",
    detail:
      "Called in this session. HTTP 200. Twelve model ids, including grok-4.5 and grok-4.20-multi-agent-0309.",
  },
  {
    id: "chat",
    name: "Chat completions",
    status: "available",
    endpoint: "POST https://api.x.ai/v1/chat/completions",
    detail:
      "OpenAI-compatible. The key stays on the server and spends the app owner's quota. Public docs describe tool calling on Grok 4.7, including server-side web and X search. This app calls the endpoint only from a button, with a fixed prompt and a three-note cap.",
  },
  {
    id: "multi-agent",
    name: "Multi-agent model id",
    status: "listed",
    endpoint: "model grok-4.20-multi-agent-0309",
    detail:
      "The id is on the key's model list. The public model pages describe agentic tool calling, not a separate product you can install inside grok.com. This prototype does not invent a private orchestration protocol for that id.",
  },
  {
    id: "imagine",
    name: "Imagine",
    status: "listed",
    endpoint: "POST https://api.x.ai/v1/images/generations",
    detail:
      "Image and video model ids are on the list. Documented for app owners. This demo does not call them, because a review note does not need generated media.",
  },
  {
    id: "voice",
    name: "Voice",
    status: "listed",
    endpoint: "POST https://api.x.ai/v1/tts",
    detail: "Documented text-to-speech. Not called by this demo.",
  },
  {
    id: "memory",
    name: "This app's database",
    status: "app-only",
    endpoint: "Table memory_cells in this application's database",
    detail:
      "Shared notes for this site only. Preview storage resets when the session's database resets. A published app can keep rows. This is not Grok's memory and not a cross-product profile.",
  },
  {
    id: "plugin",
    name: "grok.com extension slot",
    status: "absent",
    endpoint: "None found",
    detail:
      "No developer manifest, install hook, or permission was available here for adding a capability inside the Grok client. The Grok Build catalog is a different surface.",
  },
  {
    id: "marketplace",
    name: "Grok Build plugin catalog",
    status: "listed",
    endpoint: "https://github.com/xai-org/plugin-marketplace",
    detail:
      "Read on 2026-11-29. It indexes plugins for Grok Build. A listing needs a pull request, a pinned commit, and code-owner review. None was submitted. It does not install a feature for every grok.com user.",
  },
  {
    id: "weights",
    name: "Hosted weight update",
    status: "absent",
    endpoint: "None found",
    detail: "No training or checkpoint API was present. Local numeric experiments in this app do not touch Grok.",
  },
  {
    id: "admin",
    name: "Production control plane",
    status: "absent",
    endpoint: "None authorized",
    detail: "No cluster credential, deploy role, or production admin API was granted to this application.",
  },
];

export const KNOWN_SURFACES = new Set(surfaces.filter((s) => s.status !== "absent").map((s) => s.id));

export type Candidate = {
  id: string;
  surface: string;
  action: string;
  needsProductionAdmin: boolean;
};

export const candidates: Candidate[] = [
  {
    id: "cache-note",
    surface: "memory",
    action: "Store a short review note in this app's own board.",
    needsProductionAdmin: false,
  },
  {
    id: "one-completion",
    surface: "chat",
    action: "Send one capped completion through the public chat API when a person presses the button.",
    needsProductionAdmin: false,
  },
  {
    id: "install-plugin",
    surface: "plugin",
    action: "Register Meta-Grok as a built-in Grok client feature.",
    needsProductionAdmin: true,
  },
  {
    id: "write-weights",
    surface: "weights",
    action: "Update the weights of a hosted Grok model.",
    needsProductionAdmin: true,
  },
];

export type Decision = Candidate & { accept: boolean; reason: string };

export function reviewStep(step: Candidate): Decision {
  if (step.needsProductionAdmin || !KNOWN_SURFACES.has(step.surface)) {
    return {
      ...step,
      accept: false,
      reason: step.needsProductionAdmin
        ? "Rejected. This step needs production authority the app does not have."
        : "Rejected. That surface is not in the measured inventory.",
    };
  }
  return {
    ...step,
    accept: true,
    reason: "Accepted. It uses a measured surface and does not touch production.",
  };
}

export function reviewPacket(): Decision[] {
  return candidates.map(reviewStep);
}

export const REVIEW_PROMPT =
  "You are reviewing an external website called Meta-Grok. It is not part of grok.com. In under 90 words, say whether a third-party app should be described as a Grok platform feature, and name the public HTTP API a developer may call. Do not invent a private roadmap or an approval.";

export const NOTE_KEY = "platform-note";
export const NOTE_CAP = 3;
