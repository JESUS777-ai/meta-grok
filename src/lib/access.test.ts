import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accessGranted, accessRequest } from "./xai/access-request.ts";

describe("production access request", () => {
  it("is a draft and grants nothing", () => {
    assert.equal(accessRequest.sent, false);
    assert.equal(accessRequest.granted, false);
    assert.equal(accessRequest.items.length, 8);
    assert.equal(accessRequest.items.every((item) => item.granted === false), true);
    assert.equal(accessGranted(), false);
    assert.equal(accessGranted({ sent: true, granted: false }), false);
  });
});
