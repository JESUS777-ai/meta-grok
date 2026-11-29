import assert from "node:assert/strict";
import { describe, it } from "node:test";
import published from "./published-run.json" with { type: "json" };
import { gradientAgrees, runStudy, trainOnce } from "./lightloop.ts";

describe("lightloop", () => {
  it("matches a finite-difference gradient", () => {
    const worst = gradientAgrees();
    assert.ok(worst < 1e-6, `gradient error ${worst}`);
  });

  it("reproduces the published study", () => {
    const study = runStudy(29);
    assert.equal(study.acceptedCount, published.study.acceptedCount);
    assert.equal(study.champion.generation, published.study.champion.generation);
    assert.equal(study.champion.valLoss.toFixed(4), published.study.champion.valLoss.toFixed(4));
    assert.ok(study.champion.valLoss < study.steps[0].valLoss);
  });

  it("updates local weights and stays deterministic", () => {
    const config = { hidden: 8, lr: 0.2, epochs: 80, l2: 0 };
    const before = trainOnce(29, { ...config, epochs: 0 });
    const after = trainOnce(29, config);
    const again = trainOnce(29, config);
    assert.notEqual(before.weights.join(","), after.weights.join(","));
    assert.equal(after.weights.join(","), again.weights.join(","));
    assert.ok(after.valLoss < before.valLoss);
    assert.equal(after.valLoss.toFixed(4), published.weightDemo.after.valLoss.toFixed(4));
  });
});
