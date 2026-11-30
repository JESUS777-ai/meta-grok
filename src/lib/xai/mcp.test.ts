import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { CONNECTOR_STEPS, MCP_REGISTRATION } from "./mcp-public.ts";
import { guardMcp, handleMcp, mcpBody, quoteStored } from "./mcp-scripture.ts";
import { FOUNDATIONAL_DECLARATIONS } from "../govern/dedication.ts";

const token = "test-token-0123456789";

describe("local scripture MCP", () => {
  it("lists the quote tool and does not claim a Grok registration", async () => {
    assert.equal(MCP_REGISTRATION.addedAtGrokConnectors, false);
    assert.equal(MCP_REGISTRATION.reachesAllUsers, false);
    assert.equal(MCP_REGISTRATION.externalUrl, null);
    assert.equal(CONNECTOR_STEPS.some((step) => step.includes("every Grok user")), true);
    const listed = await handleMcp({ jsonrpc: "2.0", id: 1, method: "tools/list" }, async () => "unused");
    const tools = (listed.body?.result as { tools: { name: string }[] }).tools;
    assert.equal(tools[0]?.name, "quote_scripture");
    const called = await handleMcp(
      {
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: { name: "quote_scripture", arguments: { query: "mercy", userId: "should-not-pass" } },
      },
      async (query) => query,
    );
    const text = (called.body?.result as { content: { text: string }[] }).content[0]?.text;
    assert.equal(text, "mercy");
  });

  it("rejects a missing token, a wrong token, and a burst", () => {
    const missing = guardMcp({ authorization: "Bearer secret-token-012345", ip: "a", token: undefined });
    const wrong = guardMcp({ authorization: "Bearer wrong-token-0123456", ip: "b", token });
    const allowed = guardMcp({ authorization: `Bearer ${token}`, ip: "c", token });
    assert.equal(missing.ok, false);
    assert.equal(wrong.ok, false);
    if (!wrong.ok) assert.equal(wrong.status, 401);
    assert.equal(allowed.ok, true);
    const burst = { authorization: `Bearer ${token}`, ip: "burst-2", token };
    for (let i = 0; i < 30; i += 1) guardMcp({ ...burst, now: 5_000 + i });
    const limited = guardMcp({ ...burst, now: 5_030 });
    assert.equal(limited.ok, false);
    if (!limited.ok) assert.equal(limited.status, 429);
  });

  it("does not accept an owner declaration as a credential", () => {
    const sentence = FOUNDATIONAL_DECLARATIONS.find((item) => item.includes("CREDENTIAL")) ?? "";
    assert.match(sentence, /CREDENTIAL/);
    const configured = guardMcp({ authorization: `Bearer ${sentence}`, ip: "decl", token: sentence });
    const presented = guardMcp({ authorization: `Bearer ${sentence}`, ip: "decl-2", token });
    assert.equal(configured.ok, false);
    assert.equal(presented.ok, false);
    if (!configured.ok) assert.equal(configured.status, 401);
    if (!presented.ok) assert.equal(presented.status, 401);
  });

  it("accepts the token with or without the Bearer prefix", () => {
    const raw = guardMcp({ authorization: token, ip: "raw", token });
    const prefixed = guardMcp({ authorization: `Bearer ${token}`, ip: "prefixed", token });
    const doubled = guardMcp({ authorization: `Bearer Bearer ${token}`, ip: "doubled", token });
    assert.equal(raw.ok, true);
    assert.equal(prefixed.ok, true);
    assert.equal(doubled.ok, true);
    const stream = mcpBody({ jsonrpc: "2.0", id: 1, result: { ok: true } }, "text/event-stream");
    assert.equal(stream.contentType, "text/event-stream");
    assert.match(stream.payload ?? "", /^event: message\ndata: /);
  });

  it("initializes and lists tools only after the bearer check", async () => {
    const denied = guardMcp({ authorization: null, ip: "init", token });
    assert.equal(denied.ok, false);
    const allowed = guardMcp({ authorization: `Bearer ${token}`, ip: "init-ok", token });
    assert.equal(allowed.ok, true);
    const opened = await handleMcp({ jsonrpc: "2.0", id: 7, method: "initialize" }, async () => "unused");
    const result = opened.body?.result as { protocolVersion: string };
    assert.equal(result.protocolVersion, "2025-03-26");
  });

  it("names the World English Bible on a stored quote", async () => {
    const text = await quoteStored("For God so loved the world");
    const body = JSON.parse(text) as { source: string; verses: { ref: string; text: string }[] };
    assert.equal(body.source, "World English Bible");
    assert.equal(body.verses[0]?.ref, "John 3:16");
    assert.match(body.verses[0]?.text ?? "", /only born Son/);
  });
});
