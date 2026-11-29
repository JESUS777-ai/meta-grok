export type ProductId = "grok-chat" | "grok-build" | "future";

export type SurfaceGrant = "key-holder" | "package-only" | "not-granted";

export type GrokSurface = {
  id: string;
  product: ProductId;
  grant: SurfaceGrant;
  interface: string;
};

/** Named seams. A future official interface stays closed until xAI grants it. */
export const grokSurfaces: GrokSurface[] = [
  {
    id: "responses-function-calling",
    product: "grok-chat",
    grant: "key-holder",
    interface: "POST https://api.x.ai/v1/responses with a caller-supplied tool. The key holder pays. Other Grok users are unchanged.",
  },
  {
    id: "chat-product-tool",
    product: "grok-chat",
    grant: "not-granted",
    interface: "A grok.com Chat tool or feature flag owned by xAI product and serving. Not documented for third parties.",
  },
  {
    id: "chat-memory",
    product: "grok-chat",
    grant: "not-granted",
    interface: "Per-user memory that the person can view and delete. No such API was found. This site's board is not a substitute.",
  },
  {
    id: "chat-training",
    product: "grok-chat",
    grant: "not-granted",
    interface: "A hosted weight or fine-tune API for the Grok model. None was found.",
  },
  {
    id: "build-marketplace",
    product: "grok-build",
    grant: "package-only",
    interface: "A pull request to github.com/xai-org/plugin-marketplace with a public URL, a 40-character SHA, and code-owner review.",
  },
  {
    id: "build-serving",
    product: "grok-build",
    grant: "not-granted",
    interface: "A Grok Build install does not change Grok.com Chat serving.",
  },
  {
    id: "future-official",
    product: "future",
    grant: "not-granted",
    interface: "Any later official Grok interface is attached only when its name and contract are published. A reserved name is not access.",
  },
];

export function attachSurface(id: string): { attached: boolean; reason: string } {
  const surface = grokSurfaces.find((row) => row.id === id);
  if (!surface || surface.grant === "not-granted") {
    return { attached: false, reason: "Not granted. A name is not an interface." };
  }
  if (surface.grant === "package-only") {
    return { attached: false, reason: "The package is local. It is not listed and not installed." };
  }
  return { attached: false, reason: "The public API is callable by this key. It is not installed in Grok.com Chat." };
}

export const chatSpec = {
  product: "Grok.com Chat",
  benefits: [
    "A verse can be quoted from the stored World English Bible instead of paraphrased.",
    "Greek and Hebrew lines stay limited to the named files that matched their downloads.",
  ],
  security: [
    "The tool returns corpus text only. It does not take a user id from the client.",
    "Serving would have to own the feature flag and the kill switch. This app cannot.",
  ],
  privacy: [
    "Requested memory would be per person, visible, and deletable, and off until that person turns it on.",
    "This website's shared board is world-writable. It must not be copied into Grok user memory.",
  ],
  benchmarks: [
    "Phrase retrieval holdout: 10 of 10. Word-weight holdout: 7 of 10. Phrase retrieval stays the default.",
    "John 1–2 and Genesis 1–2 matched their downloads. Aramaic has no file.",
    "One Responses API call returned HTTP 200 and requested quote_scripture. No second call was sent.",
  ],
  rollout: [
    "xAI reviews the tool contract.",
    "An xAI-owned flag, default off, for a limited Chat experiment.",
    "No default for every user until the memory design is accepted.",
    "Rollback is xAI turning the flag off. This package cannot do that.",
  ],
} as const;

export const buildSpec = {
  product: "Grok Build",
  benefits: [
    "A skill can tell a Grok Build session to quote the stored text and to refuse a missing verse.",
  ],
  security: [
    "The skill has no network server and no credential.",
    "A marketplace merge still requires code-owner review. This process cannot approve itself.",
  ],
  privacy: [
    "The skill does not store a Grok user profile.",
  ],
  benchmarks: [
    "Same corpus measurements as the Chat specification. They were not run inside Grok Build.",
  ],
  rollout: [
    "Publish the package to a public git repository.",
    "Open a pull request that pins that commit.",
    "Wait for code-owner review. A listing, if it ever happens, is not Grok.com Chat and is not a global rollout.",
  ],
} as const;
