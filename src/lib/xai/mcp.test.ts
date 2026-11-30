import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { handleMcp, MCP_REGISTRATION } from "./mcp-scripture.ts";

describe("local scripture MCP", () => {
  it("lists the quote tool and does not claim a Grok registration", async () => {
    assert.equal(MCP_REGISTRATION.addedAtGrokConnectors, false);
    assert.equal(MCP_REGISTRATION.reachesAllUsers, false);
    const listed = await handleMcp({ jsonrpc: "2.0", id: 1, method: "tools/list" }, async () => "unused");
    const tools = (listed.body?.result as { tools: { name: string }[] }).tools;
    assert.equal(tools[0]?.name, "quote_scripture");
    const called = await handleMcp(
      { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "quote_scripture", arguments: { query: "mercy" } } },
      async (query) => `quoted:${query}`,
    );
    const text = (called.body?.result as { content: { text: string }[] }).content[0]?.text;
    assert.equal(text, "quoted:mercy");
    const noted = await handleMcp({ jsonrpc: "2.0", method: "notifications/initialized" }, async () => "unused");
    assert.equal(noted.status, 202);
    assert.equal(noted.body, null);
  });
});
