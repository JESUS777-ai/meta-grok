import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { reviewPacket } from "./platform.ts";

describe("meta-grok review packet", () => {
  it("accepts only steps that stay on measured surfaces", () => {
    const packet = reviewPacket();
    const accepted = packet.filter((step) => step.accept).map((step) => step.id);
    const rejected = packet.filter((step) => !step.accept).map((step) => step.id);
    assert.deepEqual(accepted, ["cache-note", "one-completion"]);
    assert.deepEqual(rejected, ["install-plugin", "write-weights"]);
  });
});
