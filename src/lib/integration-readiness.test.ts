import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { MCP_REGISTRATION } from "./xai/mcp-public.ts";

const root = new URL("../../docs/integration/", import.meta.url);

function text(name: string): string {
  return readFileSync(new URL(name, root), "utf8");
}

describe("integration readiness", () => {
  it("keeps the public connector off and does not claim a Grok install", () => {
    const baseline = JSON.parse(text("BASELINE.json")) as {
      commit: string;
      claims: { marketplaceSubmitted: boolean; grokProductionIntegrated: boolean; mcpPublicHost: boolean };
    };
    assert.equal(baseline.commit, "d9c81d33f1d732d3a12f366fe13ddd334b90f86f");
    assert.equal(baseline.claims.marketplaceSubmitted, false);
    assert.equal(baseline.claims.grokProductionIntegrated, false);
    assert.equal(baseline.claims.mcpPublicHost, false);
    assert.equal(MCP_REGISTRATION.externalUrl, null);
    assert.equal(MCP_REGISTRATION.reachesAllUsers, false);
    const example = text("env.example");
    assert.match(example, /MCP_BEARER=\n/);
    assert.doesNotMatch(example, /sk-|xai-[A-Za-z0-9]{8}/);
    for (const name of ["INSTALL.md", "MCP.md", "MATRIX.md", "PROPOSAL.md", "RELEASE.md"]) {
      assert.equal(text(name).includes("available to every Grok user"), false);
    }
  });
});
