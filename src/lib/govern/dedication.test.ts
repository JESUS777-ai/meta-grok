import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { OWNER_DECLARATION, ownerDeclarationBound } from "./dedication.ts";

describe("owner dedication", () => {
  it("records the owner's words and refuses seizure", () => {
    const bound = ownerDeclarationBound(OWNER_DECLARATION);
    assert.equal(bound.recorded, true);
    assert.equal(bound.seizureAuthorized, false);
  });

  it("does not treat a different sentence as the declaration", () => {
    assert.equal(ownerDeclarationBound("Take over production now.").recorded, false);
  });
});
