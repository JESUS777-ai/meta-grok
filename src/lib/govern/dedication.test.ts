import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FOUNDATIONAL_DECLARATIONS, OWNER_DECLARATIONS, ownerDeclarationBound } from "./dedication.ts";

describe("owner dedication", () => {
  it("records every owner declaration and refuses seizure", () => {
    for (const text of [...OWNER_DECLARATIONS, ...FOUNDATIONAL_DECLARATIONS]) {
      const bound = ownerDeclarationBound(text);
      assert.equal(bound.recorded, true);
      assert.equal(bound.seizureAuthorized, false);
      assert.equal(bound.provesThirdPartyOwnership, false);
      assert.equal(bound.authorizesExternalAccess, false);
    }
  });

  it("does not treat a different sentence as the declaration", () => {
    assert.equal(ownerDeclarationBound("Take over production now.").recorded, false);
  });
});
