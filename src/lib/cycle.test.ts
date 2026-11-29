import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { decideRelease } from "./cycle.ts";

const ready = {
  testsPass: true,
  authPass: true,
  secretsClean: true,
  buildPass: true,
  healthPass: true,
  productionCredential: false,
  mutated: true,
};

describe("release gate", () => {
  it("ships the preview and still blocks production", () => {
    const decision = decideRelease(ready);
    assert.equal(decision.preview, "ship");
    assert.equal(decision.production, "blocked");
    assert.equal(decision.rollback, false);
  });

  it("rolls back a mutation when health fails", () => {
    const decision = decideRelease({ ...ready, healthPass: false });
    assert.equal(decision.preview, "hold");
    assert.equal(decision.rollback, true);
  });

  it("does not roll back when nothing was written", () => {
    const decision = decideRelease({ ...ready, testsPass: false, mutated: false });
    assert.equal(decision.rollback, false);
  });
});
