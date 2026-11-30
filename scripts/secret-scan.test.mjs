import assert from "node:assert/strict";
import test from "node:test";
import { secretHits } from "./secret-scan.mjs";

test("names a secret pattern without returning the value", () => {
  const line = ["MCP", "BEARER"].join("_") + "=" + ["not", "a", "real", "token", "value"].join("-");
  const hits = secretHits(`${line}\n`);
  assert.deepEqual(hits, ["mcp-bearer-assigned"]);
  assert.equal(hits.join(" ").includes("token"), false);
});

test("accepts an empty bearer and ordinary prose", () => {
  assert.deepEqual(secretHits("MCP_BEARER=\nThe word skill is not a key.\n"), []);
});
