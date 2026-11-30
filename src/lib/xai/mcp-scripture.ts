import { timingSafeEqual } from "node:crypto";
import { answerFromCorpus } from "../bible/answer.ts";
import { buildIndex } from "../bible/rank.ts";
import webCorpus from "../bible/web.json" with { type: "json" };
import { FOUNDATIONAL_DECLARATIONS, OWNER_DECLARATIONS } from "../govern/dedication.ts";
import { accessTokenValid } from "./oauth.ts";
import { SCRIPTURE_TOOL, scriptureToolOutput } from "./scripture-tool.ts";

export { CONNECTOR_STEPS, MCP_REGISTRATION } from "./mcp-public.ts";

const WINDOW_MS = 60_000;
const LIMIT = 30;
const hits = new Map<string, number[]>();
const recordedDeclarations = new Set<string>([...OWNER_DECLARATIONS, ...FOUNDATIONAL_DECLARATIONS]);

function isDeclaration(value: string): boolean {
  return recordedDeclarations.has(value.trim());
}

function presentedSecret(header: string | null): string | null {
  if (!header) return null;
  const value = header.trim();
  if (!value) return null;
  const bearer = /^(?:Bearer\s+)+(\S+)$/i.exec(value);
  if (bearer) return bearer[1] ?? null;
  return /^\S+$/.test(value) ? value : null;
}

function sameSecret(presented: string, expected: string): boolean {
  const left = Buffer.from(presented);
  const right = Buffer.from(expected);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/** Fail closed. A missing host token is not an open endpoint. */
export function guardMcp(input: {
  authorization: string | null;
  ip: string;
  token: string | undefined;
  now?: number;
}): { ok: true } | { ok: false; status: 401 | 429; message: string } {
  const now = input.now ?? Date.now();
  const key = input.ip.trim() || "unknown";
  const recent = (hits.get(key) ?? []).filter((time) => now - time < WINDOW_MS);
  if (recent.length >= LIMIT) {
    hits.set(key, recent);
    return { ok: false, status: 429, message: "Too many requests." };
  }
  recent.push(now);
  hits.set(key, recent);
  const expected = input.token?.trim() ?? "";
  if (expected.length < 16 || isDeclaration(expected)) {
    return { ok: false, status: 401, message: "The connector token is not configured." };
  }
  const presented = presentedSecret(input.authorization);
  if (!presented || isDeclaration(presented)) return { ok: false, status: 401, message: "Unauthorized." };
  if (sameSecret(presented, expected) || accessTokenValid(presented, expected, now)) return { ok: true };
  return { ok: false, status: 401, message: "Unauthorized." };
}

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
    const query = params?.arguments?.query;
    if (params?.name !== "quote_scripture" || typeof query !== "string" || query.trim().length < 2 || query.length > 200) {
      return { status: 200, body: error(message.id, -32602, "quote_scripture requires one query string.") };
    }
    const text = await quote(query.trim());
    return {
      status: 200,
      body: { jsonrpc: "2.0", id: message.id ?? null, result: { content: [{ type: "text", text }] } },
    };
  }
  return { status: 200, body: error(message.id, -32601, "Method not found") };
}

export function mcpBody(body: Record<string, unknown> | null, accept: string | null): { contentType: string; payload: string | null } {
  if (body === null) return { contentType: "application/json", payload: null };
  if ((accept ?? "").includes("text/event-stream")) {
    return { contentType: "text/event-stream", payload: `event: message\ndata: ${JSON.stringify(body)}\n\n` };
  }
  return { contentType: "application/json", payload: JSON.stringify(body) };
}

const index = buildIndex((webCorpus as { verses: { book: string; chapter: number; verse: number; text: string }[] }).verses);

export async function quoteStored(query: string): Promise<string> {
  const answer = answerFromCorpus(index, query, new Map());
  const body = JSON.parse(scriptureToolOutput(answer)) as Record<string, unknown>;
  body.source = "World English Bible";
  return JSON.stringify(body);
}
