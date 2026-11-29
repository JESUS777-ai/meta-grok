import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { experiences, installInto, missionComplete, rolloutParts } from "./ecosystem.ts";

describe("Grok ecosystem", () => {
  it("does not treat a local package or an API key as deployment to every user", () => {
    assert.equal(missionComplete(), false);
    assert.equal(experiences.every((row) => row.nativeInstall === false), true);
    assert.equal(experiences.every((row) => row.reachesAllUsers === false), true);
    for (const row of experiences) {
      assert.equal(installInto(row.id).installed, false);
    }
    assert.equal(installInto("not-a-product").installed, false);
    assert.equal(rolloutParts.some((row) => row.state === "unprovisioned"), true);
  });

  it("refuses a partial fixture", () => {
    const one = [{ ...experiences[0], nativeInstall: true, reachesAllUsers: true }];
    assert.equal(missionComplete(one), true);
    assert.equal(missionComplete([...one, experiences[1]]), false);
  });
});
