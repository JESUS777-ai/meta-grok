import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deploymentRecords, installInto, matrix, missionComplete, type DeploymentRecord } from "./ecosystem.ts";
import { exportAsGrokMemory, localScriptureContract } from "./independent-contract.ts";
import { integrationSpecs } from "./integration-specs.ts";

describe("Grok ecosystem", () => {
  it("stays closed with no deployment evidence", () => {
    assert.equal(deploymentRecords.length, 0);
    assert.equal(missionComplete(), false);
    assert.equal(matrix().every((row) => row.operational === false), true);
    assert.equal(integrationSpecs.length, matrix().length);
    for (const row of matrix()) {
      assert.equal(installInto(row.id).installed, false);
      assert.equal(integrationSpecs.some((spec) => spec.id === row.id), true);
    }
  });

  it("does not accept a self-filed deployment claim", () => {
    const forged: DeploymentRecord[] = matrix().flatMap((row) => [
      { experienceId: row.id, kind: "native-install", proof: "https://example.invalid/deployed" },
      { experienceId: row.id, kind: "all-users", proof: "Marked complete by the operator." },
    ]);
    assert.equal(missionComplete(forged), false);
    assert.equal(matrix(forged).some((row) => row.operational), false);
  });

  it("builds the local contract without a Grok install", () => {
    const contract = localScriptureContract();
    assert.equal(contract.ready, true);
    assert.equal(contract.refusesInvention, true);
    assert.equal(contract.queryOnly, true);
    assert.equal(exportAsGrokMemory().exported, false);
  });
});
