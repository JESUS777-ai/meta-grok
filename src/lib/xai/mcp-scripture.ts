import { answerFromCorpus } from "../bible/answer.ts";
import { buildIndex, type Verse } from "../bible/rank.ts";
import { SCRIPTURE_TOOL, scriptureToolOutput } from "./scripture-tool.ts";

export const MCP_REGISTRATION = {
  path: "/api/mcp",
  public: false,
  addedAtGrokConnectors: false,
  reachesAllUsers: false,
  reason:
    "A custom connector is added by one person at grok.com/connectors and needs a public URL. This preview is not public. A remote MCP tool on the API is supplied per request. Neither is a native install for every Grok user.",
} as const;

type Rpc = { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: unknown };

function error(id: unknown, code: number, message: string) {
  return { jsonrpc: "2.0" as const, id: id ?? null, error: { code, message } };
}

const tool = {
  name: SCRIPTURE_TOOL.name,
  description: SCRIPTURE_TOOL.description,
  inputSchema: SCRIPTURE_TOOL.parameters,
};

export async function handleMcp(
  raw: unknown,
  quote: (query: string) => Promise<string> | string,
): Promise<{ status: number; body: Record<string, unknown> | null }> {
  if (!raw || typeof raw !== "object") return { status: 400, body: error(null, -32700, "Parse error") };
  const message = raw as Rpc;
  if (message.jsonrpc !== "2.0" || typeof message.method !== "string") {
    return { status: 400, body: error(message.id, -32600, "Invalid Request") };
  }
  if (message.method.startsWith("notifications/")) return { status: 202, body: null };
  if (message.method === "initialize") {
    return {
      status: 200,
      body: {
        jsonrpc: "2.0",
        id: message.id ?? null,
        result: {
          protocolVersion: "2025-03-26",
          capabilities: { tools: {} },
          serverInfo: { name: "meta-grok-scripture", version: "0" },
        },
      },
    };
  }
  if (message.method === "tools/list") {
    return { status: 200, body: { jsonrpc: "2.0", id: message.id ?? null, result: { tools: [tool] } } };
  }
  if (message.method === "tools/call") {
    const params = message.params as { name?: string; arguments?: { query?: unknown } } | undefined;
    if (params?.name !== "quote_scripture" || typeof params.arguments?.query !== "string") {
      return { status: 200, body: error(message.id, -32602, "quote_scripture requires a query string.") };
    }
    const text = await quote(params.arguments.query);
    return {
      status: 200,
      body: { jsonrpc: "2.0", id: message.id ?? null, result: { content: [{ type: "text", text }] } },
    };
  }
  return { status: 200, body: error(message.id, -32601, "Method not found") };
}

let index: ReturnType<typeof buildIndex> | null = null;

export async function quoteStored(query: string): Promise<string> {
  if (!index) {
    const web = (await import("../bible/web.json")).default as { verses: Verse[] };
    index = buildIndex(web.verses);
  }
  return scriptureToolOutput(answerFromCorpus(index, query, new Map()));
}
