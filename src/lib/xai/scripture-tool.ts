import type { ScriptureAnswer } from "../bible/answer.ts";

/** Responses API custom tool. Shape checked against docs.x.ai function calling on 2026-11-29. */
export const SCRIPTURE_TOOL = {
  type: "function" as const,
  name: "quote_scripture",
  description:
    "Quote the World English Bible. Return only verses from that corpus, with the reference. Never invent a verse. Never present the result as a private message from God.",
  parameters: {
    type: "object" as const,
    properties: {
      query: {
        type: "string",
        description: "Words to find in the World English Bible.",
      },
    },
    required: ["query"],
    additionalProperties: false,
  },
};

/** Chat Completions predecessor shape. Same tool, nested under function. */
export const SCRIPTURE_TOOL_CHAT = {
  type: "function" as const,
  function: {
    name: SCRIPTURE_TOOL.name,
    description: SCRIPTURE_TOOL.description,
    parameters: SCRIPTURE_TOOL.parameters,
  },
};

export const integrationStatus = {
  id: "meta-grok-scripture-tool",
  production: "not-integrated" as const,
  observed: "2026-11-29",
  publicPath:
    "The public Responses API lets a caller attach this tool. The model may request it. The caller runs it and sends the JSON back. That does not install the tool in Grok.",
  approval: [
    {
      who: "Whoever holds the API key",
      can: "Call the public API. Their key spends their quota. Other Grok users are unchanged.",
    },
    {
      who: "xAI product and serving",
      can: "Choose to offer a tool inside Grok. This application cannot make that choice.",
    },
    {
      who: "xAI security",
      can: "Issue a production credential. None was issued here.",
    },
  ],
  blocked: [
    "Hosted weight upload is not in the public function-calling guide.",
    "No grok.com install hook was found.",
    "This process cannot deploy a change to every Grok user.",
  ],
};

export function scriptureToolOutput(answer: ScriptureAnswer): string {
  return JSON.stringify({
    translation: "WEB",
    license: "public-domain",
    refused: answer.refused,
    verses: answer.scripture.map((hit) => ({ ref: hit.ref, text: hit.text })),
    note: answer.note,
    invitation: answer.invitation,
  });
}
